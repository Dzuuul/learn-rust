import { layoutGraph } from "./graph";
import type { Repo } from "./repo";

const ROW = 44;
const LANE = 18;
const COLORS = ["var(--verdigris)", "var(--flare)", "var(--cobalt)", "var(--ochre)"];

export function CommitGraph({ repo }: { repo: Repo }) {
  const nodes = layoutGraph(repo);
  if (nodes.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada commit.</p>;
  }
  const row = new Map(nodes.map((n, index) => [n.id, index]));
  const x = (lane: number) => 8 + lane * LANE;
  const y = (index: number) => index * ROW + ROW / 2;
  const width = x(Math.max(...nodes.map((n) => n.lane))) + 10;

  return (
    <div className="flex gap-2">
      <svg aria-hidden width={width} height={nodes.length * ROW} className="shrink-0">
        {nodes.flatMap((node, index) =>
          node.parents.map((parent) => {
            const to = row.get(parent);
            if (to === undefined) return null;
            const from = nodes[to];
            const [x1, y1, x2, y2] = [x(node.lane), y(index), x(from.lane), y(to)];
            return (
              <path
                key={`${node.id}-${parent}`}
                d={`M${x1} ${y1} C ${x1} ${y1 + ROW / 2}, ${x2} ${y2 - ROW / 2}, ${x2} ${y2}`}
                fill="none"
                stroke={COLORS[Math.max(node.lane, from.lane) % COLORS.length]}
                strokeWidth={2.5}
              />
            );
          }),
        )}
        {nodes.map((node, index) => (
          <circle
            key={node.id}
            cx={x(node.lane)}
            cy={y(index)}
            r={6}
            fill={COLORS[node.lane % COLORS.length]}
          />
        ))}
      </svg>
      <ol className="min-w-0 flex-1" aria-label="Riwayat commit, terbaru di atas">
        {nodes.map((node) => (
          <li key={node.id} style={{ height: ROW }} className="flex flex-col justify-center">
            <span className="truncate text-sm">
              <code className="mr-1.5 text-muted-foreground">{node.id}</code>
              {node.message}
              {node.parents.length > 1 && <span className="sr-only"> (merge commit)</span>}
            </span>
            {node.labels.length > 0 && (
              <span className="truncate font-mono text-xs font-semibold">
                {node.labels.join(", ")}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
