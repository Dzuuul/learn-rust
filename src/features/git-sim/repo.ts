/**
 * Simulator Git kecil untuk latihan. Murni dan deterministik: keadaan repo hanyalah hasil
 * menjalankan daftar perintah, jadi browser (pratinjau) dan server (penilaian) selalu sepakat.
 * Hanya perintah yang diajarkan di materi yang didukung.
 */
export type Files = Record<string, string>;
export type Commit = { id: string; message: string; parents: string[]; files: Files };
export type Repo = {
  initialized: boolean;
  /** Working tree, staging area (index), dan semua commit sesuai urutan dibuat. */
  work: Files;
  index: Files;
  commits: Commit[];
  branches: Record<string, string | null>;
  head: string;
  merging: { from: string; name: string; conflicts: string[] } | null;
};

export type Step = { repo: Repo; output: string; failed: boolean };

class GitError extends Error {}

export const emptyRepo = (): Repo => ({
  initialized: false,
  work: {},
  index: {},
  commits: [],
  branches: { main: null },
  head: "main",
  merging: null,
});

export const findCommit = (repo: Repo, id: string | null) => repo.commits.find((c) => c.id === id);
export const headFiles = (repo: Repo): Files =>
  findCommit(repo, repo.branches[repo.head])?.files ?? {};

export type Change = { file: string; kind: "baru" | "diubah" | "dihapus" };

export function changes(from: Files, to: Files): Change[] {
  return [...new Set([...Object.keys(from), ...Object.keys(to)])]
    .sort()
    .flatMap((file): Change[] => {
      if (!(file in from)) return [{ file, kind: "baru" }];
      if (!(file in to)) return [{ file, kind: "dihapus" }];
      return from[file] === to[file] ? [] : [{ file, kind: "diubah" }];
    });
}

/** Semua leluhur sebuah commit, termasuk dirinya. */
function ancestors(repo: Repo, id: string | null): Set<string> {
  const seen = new Set<string>();
  const queue = id ? [id] : [];
  while (queue.length > 0) {
    const next = queue.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(findCommit(repo, next)?.parents ?? []));
  }
  return seen;
}

function commitId(repo: Repo, message: string): string {
  let hash = 2166136261;
  for (const char of `${repo.commits.length}:${repo.head}:${message}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  return hash.toString(16).padStart(8, "0").slice(0, 7);
}

function addCommit(repo: Repo, message: string, parents: string[]): Commit {
  const commit = { id: commitId(repo, message), message, parents, files: { ...repo.index } };
  repo.commits.push(commit);
  repo.branches[repo.head] = commit.id;
  return commit;
}

/** Memecah baris perintah; teks dalam kutip tetap satu argumen. */
function tokenize(line: string): string[] {
  const tokens = line.match(/"[^"]*"|'[^']*'|>>|>|[^\s>"']+/g) ?? [];
  return tokens.map((t) => (/^(".*"|'.*')$/.test(t) ? t.slice(1, -1) : t));
}

const own = <T>(record: Record<string, T>, key: string) => Object.hasOwn(record, key);

function validName(name: string | undefined): string {
  if (!name || !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(name) || name === "__proto__") {
    throw new GitError(`fatal: '${name ?? ""}' bukan nama yang valid`);
  }
  return name;
}

function status(repo: Repo): string {
  const out = [`On branch ${repo.head}`];
  if (!repo.branches[repo.head]) out.push("No commits yet");
  const conflicts = repo.merging?.conflicts ?? [];
  const list = (title: string, items: string[]) => {
    if (items.length > 0) out.push("", title, ...items.map((i) => `    ${i}`));
  };
  const label = { baru: "new file", diubah: "modified", dihapus: "deleted" };
  const staged = changes(headFiles(repo), repo.index).filter((c) => !conflicts.includes(c.file));
  const unstaged = changes(repo.index, repo.work).filter((c) => !conflicts.includes(c.file));

  list(
    "Unmerged paths:",
    conflicts.map((f) => `both modified: ${f}`),
  );
  list(
    "Changes to be committed:",
    staged.map((c) => `${label[c.kind]}: ${c.file}`),
  );
  list(
    "Changes not staged for commit:",
    unstaged.filter((c) => c.kind !== "baru").map((c) => `${label[c.kind]}: ${c.file}`),
  );
  list(
    "Untracked files:",
    unstaged.filter((c) => c.kind === "baru").map((c) => c.file),
  );
  if (out.length === (repo.branches[repo.head] ? 1 : 2)) {
    out.push(
      repo.merging
        ? "All conflicts fixed: run git commit"
        : "nothing to commit, working tree clean",
    );
  }
  return out.join("\n");
}

function diff(from: Files, to: Files): string {
  return changes(from, to)
    .map(({ file }) => {
      const a = (from[file] ?? "").split("\n").slice(0, -1);
      const b = (to[file] ?? "").split("\n").slice(0, -1);
      const removed = a.filter((line) => !b.includes(line)).map((line) => `- ${line}`);
      const added = b.filter((line) => !a.includes(line)).map((line) => `+ ${line}`);
      return [`diff --git a/${file} b/${file}`, ...removed, ...added].join("\n");
    })
    .join("\n");
}

function isDirty(repo: Repo): boolean {
  const tracked = changes(repo.index, repo.work).filter((c) => c.kind !== "baru");
  return tracked.length > 0 || changes(headFiles(repo), repo.index).length > 0;
}

/** Menerapkan isi commit tujuan ke index dan working tree, mempertahankan perubahan lokal. */
function moveTo(repo: Repo, target: Files) {
  const current = headFiles(repo);
  for (const { file } of changes(current, target)) {
    const touched = repo.work[file] !== current[file] || repo.index[file] !== current[file];
    if (touched && (repo.work[file] !== target[file] || repo.index[file] !== target[file])) {
      throw new GitError(
        `error: perubahan lokal pada '${file}' akan tertimpa. Commit atau buang dulu perubahannya.`,
      );
    }
  }
  for (const { file } of changes(current, target)) {
    if (own(target, file)) repo.work[file] = repo.index[file] = target[file];
    else {
      delete repo.work[file];
      delete repo.index[file];
    }
  }
}

function switchTo(repo: Repo, name: string): string {
  if (!own(repo.branches, name)) throw new GitError(`fatal: invalid reference: ${name}`);
  if (repo.merging) throw new GitError("error: selesaikan merge dulu sebelum pindah branch");
  if (name === repo.head) return `Already on '${name}'`;
  moveTo(repo, findCommit(repo, repo.branches[name])?.files ?? {});
  repo.head = name;
  return `Switched to branch '${name}'`;
}

function createBranch(repo: Repo, name: string) {
  validName(name);
  if (own(repo.branches, name))
    throw new GitError(`fatal: a branch named '${name}' already exists`);
  if (!repo.branches[repo.head])
    throw new GitError("fatal: buat commit pertama dulu sebelum membuat branch");
  repo.branches[name] = repo.branches[repo.head];
}

function merge(repo: Repo, name: string): string {
  if (name === "--abort") {
    if (!repo.merging) throw new GitError("fatal: There is no merge to abort");
    repo.index = { ...headFiles(repo) };
    repo.work = { ...headFiles(repo) };
    repo.merging = null;
    return "";
  }
  if (repo.merging) throw new GitError("error: merge sebelumnya belum selesai");
  if (!own(repo.branches, name)) throw new GitError(`merge: ${name} - not something we can merge`);
  const ours = repo.branches[repo.head];
  const theirs = repo.branches[name];
  if (!theirs || ancestors(repo, ours).has(theirs)) return "Already up to date.";
  if (isDirty(repo)) throw new GitError("error: commit atau buang perubahanmu dulu sebelum merge");

  const theirFiles = findCommit(repo, theirs)!.files;
  if (!ours || ancestors(repo, theirs).has(ours)) {
    moveTo(repo, theirFiles);
    repo.branches[repo.head] = theirs;
    return `Updating ${ours}..${theirs}\nFast-forward`;
  }

  const common = ancestors(repo, theirs);
  const mine = ancestors(repo, ours);
  const base =
    [...repo.commits].reverse().find((c) => common.has(c.id) && mine.has(c.id))?.files ?? {};
  const ourFiles = headFiles(repo);
  const conflicts: string[] = [];

  for (const file of new Set([...Object.keys(ourFiles), ...Object.keys(theirFiles)])) {
    const [b, o, t] = [base[file], ourFiles[file], theirFiles[file]];
    if (o === t || t === b) continue;
    if (o === b) {
      if (t === undefined) {
        delete repo.index[file];
        delete repo.work[file];
      } else repo.index[file] = repo.work[file] = t;
      continue;
    }
    conflicts.push(file);
    repo.work[file] = `<<<<<<< HEAD\n${o ?? ""}=======\n${t ?? ""}>>>>>>> ${name}\n`;
  }

  if (conflicts.length > 0) {
    repo.merging = { from: theirs, name, conflicts: conflicts.sort() };
    return [
      ...conflicts.map((f) => `CONFLICT (content): Merge conflict in ${f}`),
      "Automatic merge failed; fix conflicts and then commit the result.",
    ].join("\n");
  }
  addCommit(repo, `Merge branch '${name}'`, [ours, theirs]);
  return "Merge made by the 'ort' strategy.";
}

function git(repo: Repo, [command, ...args]: string[]): string {
  if (command === "init") {
    if (repo.initialized) return "Reinitialized existing Git repository";
    repo.initialized = true;
    return "Initialized empty Git repository";
  }
  if (command === "config") return "";
  if (!repo.initialized) throw new GitError("fatal: not a git repository (jalankan git init dulu)");

  switch (command) {
    case "status":
      return status(repo);
    case "add": {
      if (args.length === 0) throw new GitError("Nothing specified, nothing added.");
      const all = args.some((a) => a === "." || a === "-A");
      const known = new Set([...Object.keys(repo.work), ...Object.keys(repo.index)]);
      for (const file of all ? known : args) {
        if (!known.has(file))
          throw new GitError(`fatal: pathspec '${file}' did not match any files`);
        if (own(repo.work, file)) repo.index[file] = repo.work[file];
        else delete repo.index[file];
        if (repo.merging) repo.merging.conflicts = repo.merging.conflicts.filter((f) => f !== file);
      }
      return "";
    }
    case "commit": {
      const flag = args.findIndex((a) => a === "-m" || a === "-am");
      const message = flag >= 0 ? args[flag + 1]?.trim() : undefined;
      if (!message) throw new GitError('error: tulis pesan commit: git commit -m "pesan"');
      if (repo.merging?.conflicts.length) {
        throw new GitError("error: Committing is not possible because you have unmerged files.");
      }
      if (args.includes("-a") || args[flag] === "-am") {
        for (const file of Object.keys(repo.index)) {
          if (own(repo.work, file)) repo.index[file] = repo.work[file];
          else delete repo.index[file];
        }
      }
      if (!repo.merging && changes(headFiles(repo), repo.index).length === 0) {
        throw new GitError("nothing to commit (tambahkan perubahan dengan git add)");
      }
      const parent = repo.branches[repo.head];
      const parents = [...(parent ? [parent] : []), ...(repo.merging ? [repo.merging.from] : [])];
      const commit = addCommit(repo, message, parents);
      repo.merging = null;
      return `[${repo.head} ${commit.id}] ${message}`;
    }
    case "log": {
      const reachable = ancestors(repo, repo.branches[repo.head]);
      if (reachable.size === 0) {
        throw new GitError(
          `fatal: your current branch '${repo.head}' does not have any commits yet`,
        );
      }
      const history = [...repo.commits].reverse().filter((c) => reachable.has(c.id));
      return history
        .map((c) =>
          args.includes("--oneline") ? `${c.id} ${c.message}` : `commit ${c.id}\n    ${c.message}`,
        )
        .join("\n");
    }
    case "diff":
      return args.includes("--staged") || args.includes("--cached")
        ? diff(headFiles(repo), repo.index)
        : diff(
            repo.index,
            Object.fromEntries(Object.entries(repo.work).filter(([f]) => own(repo.index, f))),
          );
    case "branch": {
      if (args.length === 0) {
        return Object.keys(repo.branches)
          .sort()
          .map((b) => `${b === repo.head ? "*" : " "} ${b}`)
          .join("\n");
      }
      if (args[0] !== "-d") {
        createBranch(repo, args[0]);
        return "";
      }
      const name = args[1] ?? "";
      if (!own(repo.branches, name)) throw new GitError(`error: branch '${name}' not found`);
      if (name === repo.head)
        throw new GitError(`error: cannot delete branch '${name}' that is checked out`);
      const tip = repo.branches[name];
      if (tip && !ancestors(repo, repo.branches[repo.head]).has(tip)) {
        throw new GitError(`error: the branch '${name}' is not fully merged`);
      }
      delete repo.branches[name];
      return `Deleted branch ${name}`;
    }
    case "switch":
    case "checkout": {
      const create = command === "switch" ? "-c" : "-b";
      if (args[0] === create) {
        createBranch(repo, args[1]);
        switchTo(repo, args[1]);
        return `Switched to a new branch '${args[1]}'`;
      }
      return switchTo(repo, validName(args[0]));
    }
    case "restore": {
      const staged = args[0] === "--staged";
      const files = staged ? args.slice(1) : args;
      if (files.length === 0) throw new GitError("fatal: you must specify path(s) to restore");
      const source = staged ? headFiles(repo) : repo.index;
      const target = staged ? repo.index : repo.work;
      for (const file of files) {
        if (!own(repo.index, file) && !own(source, file)) {
          throw new GitError(`error: pathspec '${file}' did not match any file(s) known to git`);
        }
        if (own(source, file)) target[file] = source[file];
        else delete target[file];
      }
      return "";
    }
    case "merge":
      return merge(repo, args[0] ?? "");
    default:
      throw new GitError(`git: '${command ?? ""}' belum didukung di latihan ini`);
  }
}

function shell(repo: Repo, tokens: string[]): string {
  const [program, ...args] = tokens;
  switch (program) {
    case "git":
      return git(repo, args);
    case "ls":
      return Object.keys(repo.work).sort().join("  ");
    case "cat": {
      const file = args[0] ?? "";
      if (!own(repo.work, file)) throw new GitError(`cat: ${file}: No such file or directory`);
      return repo.work[file].replace(/\n$/, "");
    }
    case "rm": {
      const file = args[0] ?? "";
      if (!own(repo.work, file)) throw new GitError(`rm: ${file}: No such file or directory`);
      delete repo.work[file];
      return "";
    }
    case "echo": {
      const at = args.findIndex((a) => a === ">" || a === ">>");
      if (at < 0) return args.join(" ");
      const file = validName(args[at + 1]);
      const line = `${args.slice(0, at).join(" ")}\n`;
      repo.work[file] =
        args[at] === ">>" ? (own(repo.work, file) ? repo.work[file] : "") + line : line;
      return "";
    }
    case "help":
      return 'Perintah: git init|status|add|commit|log|diff|branch|switch|restore|merge, ls, cat, rm, echo "teks" > file';
    default:
      throw new GitError(`${program}: command not found`);
  }
}

/** Menjalankan satu baris perintah. Perintah yang gagal tidak mengubah repo. */
export function run(repo: Repo, line: string): Step {
  const tokens = tokenize(line);
  if (tokens.length === 0) return { repo, output: "", failed: false };
  const next = structuredClone(repo);
  try {
    return { repo: next, output: shell(next, tokens), failed: false };
  } catch (error) {
    if (error instanceof GitError) return { repo, output: error.message, failed: true };
    throw error;
  }
}

/** Batas perintah per latihan, agar penilaian di server tetap ringan. */
export const MAX_COMMANDS = 150;

export const commandLines = (script: string) =>
  script
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export const replay = (lines: string[], from: Repo = emptyRepo()): Repo =>
  lines.reduce((repo, line) => run(repo, line).repo, from);
