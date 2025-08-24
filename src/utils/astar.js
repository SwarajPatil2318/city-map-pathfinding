import haversine from 'haversine-distance'

export function astar(graph, startId, goalId) {
  const t0 = performance.now();

  const h = id => {
    const [lat,lng] = graph.nodes.get(id).coord;
    const [gLat,gLng] = graph.nodes.get(goalId).coord;
    return haversine({lat,lng}, {lat:gLat, lon:gLng}); // meters
  };

  const open = new Set([startId]);
  const came = new Map();
  const gScore = new Map(); const fScore = new Map();

  for (const id of graph.nodes.keys()) { gScore.set(id, Infinity); fScore.set(id, Infinity); }
  gScore.set(startId, 0);
  fScore.set(startId, h(startId));

  const getLowestF = () => {
    let best=null, bestVal=Infinity;
    for (const id of open) {
      const v = fScore.get(id) ?? Infinity;
      if (v < bestVal) { bestVal=v; best=id; }
    }
    return best;
  };

  while (open.size) {
    const current = getLowestF();
    if (current === goalId) break;
    open.delete(current);

    for (const {to, w} of graph.nodes.get(current).edges) {
      const tentative = (gScore.get(current) ?? Infinity) + w;
      if (tentative < (gScore.get(to) ?? Infinity)) {
        came.set(to, current);
        gScore.set(to, tentative);
        fScore.set(to, tentative + h(to));
        open.add(to);
      }
    }
  }

  const path = [];
  let u = goalId;
  if (came.has(u) || u === startId) {
    while (u) { path.unshift(u); if (u === startId) break; u = came.get(u); }
  }

  const t1 = performance.now();
  return { path, timeMs: t1 - t0, distance: gScore.get(goalId) };
}
