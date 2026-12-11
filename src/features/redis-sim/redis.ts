/**
 * Simulator Redis untuk latihan: subset perintah dengan balasan seperti redis-cli.
 * Waktunya virtual; baris `@tunggu 60` memajukan jam 60 detik (dipakai pemeriksaan TTL).
 */
type Value =
  | { type: "string"; value: string }
  | { type: "list"; value: string[] }
  | { type: "hash"; value: Map<string, string> }
  | { type: "set"; value: Set<string> }
  | { type: "zset"; value: Map<string, number> };
type Entry = Value & { expiresAt?: number };
type State = { keys: Map<string, Entry>; now: number };
type Reply = string | number | null | Reply[] | { status: string };

export const MAX_COMMANDS = 150;
const MAX_ARG = 200;

class RedisError extends Error {}
const fail = (message: string): never => {
  throw new RedisError(message);
};
const OK = { status: "OK" };

const integer = (text: string): number =>
  /^-?\d{1,15}$/.test(text) ? Number(text) : fail("ERR value is not an integer or out of range");
const float = (text: string): number =>
  text.trim() !== "" && Number.isFinite(Number(text))
    ? Number(text)
    : fail("ERR value is not a valid float");

function lookup(state: State, key: string): Entry | undefined {
  const entry = state.keys.get(key);
  if (entry?.expiresAt !== undefined && entry.expiresAt <= state.now) {
    state.keys.delete(key);
    return undefined;
  }
  return entry;
}

function typed<T extends Value["type"]>(state: State, key: string, type: T) {
  const entry = lookup(state, key);
  if (entry && entry.type !== type)
    fail("WRONGTYPE Operation against a key holding the wrong kind of value");
  return entry as Extract<Entry, { type: T }> | undefined;
}

function ensure<T extends Value["type"]>(
  state: State,
  key: string,
  type: T,
  create: () => Extract<Value, { type: T }>["value"],
) {
  let entry = typed(state, key, type);
  if (!entry) {
    entry = { type, value: create() } as unknown as Extract<Entry, { type: T }>;
    state.keys.set(key, entry);
  }
  return entry.value as Extract<Value, { type: T }>["value"];
}

/** Rentang gaya Redis: indeks negatif dihitung dari belakang, batas akhir ikut. */
function slice<T>(items: T[], start: number, stop: number): T[] {
  const from = start < 0 ? Math.max(items.length + start, 0) : start;
  const to = stop < 0 ? items.length + stop : stop;
  return to < from ? [] : items.slice(from, to + 1);
}

const sorted = (set: Map<string, number>) =>
  [...set].sort(([a, x], [b, y]) => x - y || (a < b ? -1 : a > b ? 1 : 0));

/** Jumlah argumen minimal tiap perintah. */
const ARITY: Record<string, number> = {
  PING: 0, SET: 2, GET: 1, DEL: 1, EXISTS: 1, INCR: 1, INCRBY: 2, DECR: 1, EXPIRE: 2, TTL: 1,
  TYPE: 1, KEYS: 1, LPUSH: 2, RPUSH: 2, LPOP: 1, RPOP: 1, LRANGE: 3, LLEN: 1, LTRIM: 3,
  HSET: 3, HGET: 2, HGETALL: 1, HINCRBY: 3, SADD: 2, SREM: 2, SMEMBERS: 1, SISMEMBER: 2,
  SCARD: 1, SINTER: 1, ZADD: 3, ZINCRBY: 3, ZSCORE: 2, ZRANK: 2, ZRANGE: 3, ZCARD: 1,
}; // prettier-ignore

function command(state: State, name: string, args: string[]): Reply {
  if (!Object.hasOwn(ARITY, name)) return fail(`ERR unknown command '${name.toLowerCase()}'`);
  if (args.length < ARITY[name])
    return fail(`ERR wrong number of arguments for '${name.toLowerCase()}' command`);
  const [key, ...rest] = args;

  switch (name) {
    case "PING":
      return { status: "PONG" };
    case "SET": {
      const [value, ...options] = rest;
      let expiresAt: number | undefined;
      for (let i = 0; i < options.length; i++) {
        const option = options[i].toUpperCase();
        if (option === "NX") {
          if (lookup(state, key)) return null;
        } else if (option === "EX" && i + 1 < options.length) {
          expiresAt = state.now + integer(options[++i]);
        } else fail("ERR syntax error");
      }
      state.keys.set(key, { type: "string", value, expiresAt });
      return OK;
    }
    case "GET":
      return typed(state, key, "string")?.value ?? null;
    case "DEL":
      return args.filter((k) => lookup(state, k) && state.keys.delete(k)).length;
    case "EXISTS":
      return args.filter((k) => lookup(state, k)).length;
    case "INCR":
    case "DECR":
    case "INCRBY": {
      const by = name === "INCR" ? 1 : name === "DECR" ? -1 : integer(rest[0]);
      const entry = typed(state, key, "string");
      const next = integer(entry?.value ?? "0") + by;
      state.keys.set(key, { type: "string", value: String(next), expiresAt: entry?.expiresAt });
      return next;
    }
    case "EXPIRE": {
      const entry = lookup(state, key);
      if (!entry) return 0;
      entry.expiresAt = state.now + integer(rest[0]);
      return 1;
    }
    case "TTL": {
      const entry = lookup(state, key);
      if (!entry) return -2;
      return entry.expiresAt === undefined ? -1 : entry.expiresAt - state.now;
    }
    case "TYPE":
      return { status: lookup(state, key)?.type ?? "none" };
    case "KEYS": {
      const pattern = new RegExp(
        `^${key
          .replace(/[.+^${}()|[\]\\]/g, "\\$&")
          .replace(/\*+/g, ".*")
          .replace(/\?/g, ".")}$`,
      );
      return [...state.keys.keys()].filter((k) => lookup(state, k) && pattern.test(k)).sort();
    }
    case "LPUSH":
    case "RPUSH": {
      const list = ensure(state, key, "list", () => []);
      for (const item of rest) list[name === "LPUSH" ? "unshift" : "push"](item);
      return list.length;
    }
    case "LPOP":
    case "RPOP": {
      const list = typed(state, key, "list")?.value;
      const item = (name === "LPOP" ? list?.shift() : list?.pop()) ?? null;
      if (list?.length === 0) state.keys.delete(key);
      return item;
    }
    case "LRANGE":
      return slice(typed(state, key, "list")?.value ?? [], integer(rest[0]), integer(rest[1]));
    case "LLEN":
      return typed(state, key, "list")?.value.length ?? 0;
    case "LTRIM": {
      const entry = typed(state, key, "list");
      if (entry) entry.value = slice(entry.value, integer(rest[0]), integer(rest[1]));
      if (entry?.value.length === 0) state.keys.delete(key);
      return OK;
    }
    case "HSET": {
      if (rest.length % 2) fail("ERR wrong number of arguments for 'hset' command");
      const hash = ensure(state, key, "hash", () => new Map());
      let added = 0;
      for (let i = 0; i < rest.length; i += 2) {
        if (!hash.has(rest[i])) added++;
        hash.set(rest[i], rest[i + 1]);
      }
      return added;
    }
    case "HGET":
      return typed(state, key, "hash")?.value.get(rest[0]) ?? null;
    case "HGETALL":
      return [...(typed(state, key, "hash")?.value ?? [])].flat();
    case "HINCRBY": {
      const by = integer(rest[1]);
      const hash = ensure(state, key, "hash", () => new Map());
      const next = integer(hash.get(rest[0]) ?? "0") + by;
      hash.set(rest[0], String(next));
      return next;
    }
    case "SADD": {
      const set = ensure(state, key, "set", () => new Set());
      const before = set.size;
      for (const member of rest) set.add(member);
      return set.size - before;
    }
    case "SREM": {
      const set = typed(state, key, "set")?.value;
      const removed = rest.filter((member) => set?.delete(member)).length;
      if (set?.size === 0) state.keys.delete(key);
      return removed;
    }
    case "SMEMBERS":
      return [...(typed(state, key, "set")?.value ?? [])].sort();
    case "SISMEMBER":
      return typed(state, key, "set")?.value.has(rest[0]) ? 1 : 0;
    case "SCARD":
      return typed(state, key, "set")?.value.size ?? 0;
    case "SINTER": {
      const sets = args.map((k) => typed(state, k, "set")?.value ?? new Set<string>());
      return [...sets[0]].filter((m) => sets.every((s) => s.has(m))).sort();
    }
    case "ZADD": {
      if (rest.length % 2) fail("ERR syntax error");
      const pairs: [string, number][] = [];
      for (let i = 0; i < rest.length; i += 2) pairs.push([rest[i + 1], float(rest[i])]);
      const set = ensure(state, key, "zset", () => new Map());
      const before = set.size;
      for (const [member, score] of pairs) set.set(member, score);
      return set.size - before;
    }
    case "ZINCRBY": {
      const by = float(rest[0]);
      const set = ensure(state, key, "zset", () => new Map());
      const next = (set.get(rest[1]) ?? 0) + by;
      set.set(rest[1], next);
      return String(next);
    }
    case "ZSCORE": {
      const score = typed(state, key, "zset")?.value.get(rest[0]);
      return score === undefined ? null : String(score);
    }
    case "ZRANK": {
      const index = sorted(typed(state, key, "zset")?.value ?? new Map()).findIndex(
        ([member]) => member === rest[0],
      );
      return index < 0 ? null : index;
    }
    case "ZRANGE": {
      const options = rest.slice(2).map((o) => o.toUpperCase());
      if (options.some((o) => o !== "REV" && o !== "WITHSCORES")) fail("ERR syntax error");
      const items = sorted(typed(state, key, "zset")?.value ?? new Map());
      if (options.includes("REV")) items.reverse();
      const range = slice(items, integer(rest[0]), integer(rest[1]));
      return options.includes("WITHSCORES")
        ? range.flatMap(([member, score]) => [member, String(score)])
        : range.map(([member]) => member);
    }
    case "ZCARD":
      return typed(state, key, "zset")?.value.size ?? 0;
    default:
      return fail(`ERR unknown command '${name.toLowerCase()}'`);
  }
}

function format(reply: Reply): string {
  if (reply === null) return "(nil)";
  if (typeof reply === "number") return `(integer) ${reply}`;
  if (typeof reply === "string") return JSON.stringify(reply);
  if (!Array.isArray(reply)) return reply.status;
  if (reply.length === 0) return "(empty array)";
  return reply.map((item, i) => `${i + 1}) ${format(item)}`).join("\n");
}

/** Memecah baris seperti redis-cli: spasi memisahkan, kutip menyatukan. */
function tokenize(line: string): string[] {
  const tokens = [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)];
  return tokens.map((m) => (m[1] ?? m[2] ?? m[3]).slice(0, MAX_ARG));
}

export type Line = { input: string; output: string; error: boolean };

export function createRedis() {
  const state: State = { keys: new Map(), now: 0 };

  /** Menjalankan banyak baris; baris kosong dan komentar (#) dilewati. */
  return function run(script: string): Line[] {
    return script
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .slice(0, MAX_COMMANDS)
      .map((input) => {
        const [name, ...args] = tokenize(input);
        if (name === "@tunggu") {
          state.now += Number(args[0]) || 0;
          return { input, output: "", error: false };
        }
        try {
          return { input, output: format(command(state, name.toUpperCase(), args)), error: false };
        } catch (error) {
          if (!(error instanceof RedisError)) throw error;
          return { input, output: `(error) ${error.message}`, error: true };
        }
      });
  };
}
