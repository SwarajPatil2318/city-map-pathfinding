export function dijkstra(graph, startId, goalId) {
  const t0 = performance.now();

  const dist = new Map();
  const prev = new Map();
  const pq = new Map(); // poor-man priority queue

  for (const id of graph.nodes.keys()) dist.set(id, Infinity);
  dist.set(startId, 0); pq.set(startId, 0);

  const popMin = () => {
    let mId=null, m=Infinity;
    for (const [id,v] of pq) if (v<m){m=v; mId=id;}
    if (mId!==null) pq.delete(mId);
    return mId;
  };

  while (pq.size) {
    const u = popMin();
    if (!u) break;
    if (u === goalId) break;

    for (const {to, w} of graph.nodes.get(u).edges) {
      const alt = dist.get(u) + w;
      if (alt < dist.get(to)) {
        dist.set(to, alt);
        prev.set(to, u);
        pq.set(to, alt);
      }
    }
  }

  const path = [];
  let u = goalId;
  if (prev.has(u) || u === startId) {
    while (u) { path.unshift(u); if (u === startId) break; u = prev.get(u); }
  }

  const t1 = performance.now();
  return { path, timeMs: t1 - t0, distance: dist.get(goalId) };
}
