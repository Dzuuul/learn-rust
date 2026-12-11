import { Aggregator, Query } from "mingo";

type Doc = Record<string, unknown>;

/** Meniru koleksi MongoDB di atas array, memakai bahasa query dari mingo. */
function koleksi(data: Doc[]) {
  return {
    find(filter: Doc = {}, projection: Doc = {}) {
      return new Query(filter).find<Doc>(data, projection).all();
    },
    aggregate(pipeline: Doc[]) {
      return new Aggregator(pipeline).run(data);
    },
  };
}

export const mongoScope = { koleksi };
