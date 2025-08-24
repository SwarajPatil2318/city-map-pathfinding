// Build a graph from a LineString/MultiLineString road GeoJSON.
// Each coordinate (lng,lat) becomes a node id "lng,lat".
// Edges connect consecutive vertices on each line with weight = haversine meters.

import haversine from 'haversine-distance'

export function buildGraph(geojson) {
  const nodes = new Map(); // id -> { id, coord:[lat,lng], edges:[{to, w}] }
  const addNode = (lat, lng) => {
    const id = `${lat.toFixed(6)},${lng.toFixed(6)}`;
    if (!nodes.has(id)) nodes.set(id, { id, coord:[lat,lng], edges:[] });
    return id;
  };

  const addEdge = (aId,bId,a,b) => {
    const w = haversine({lat:a[0], lon:a[1]}, {lat:b[0], lon:b[1]});
    nodes.get(aId).edges.push({ to:bId, w });
    nodes.get(bId).edges.push({ to:aId, w });
  };

  for (const f of geojson.features) {
    const g = f.geometry;
    if (!g) continue;
    const lines = g.type === 'LineString' ? [g.coordinates] :
                  g.type === 'MultiLineString' ? g.coordinates : [];
    for (const line of lines) {
      for (let i=0;i<line.length-1;i++) {
        const [lng1,lat1] = line[i];
        const [lng2,lat2] = line[i+1];
        const aId = addNode(lat1,lng1);
        const bId = addNode(lat2,lng2);
        addEdge(aId,bId,[lat1,lng1],[lat2,lng2]);
      }
    }
  }

  return {
    nodes,
    // find nearest node id to a lat,lng
    nearestId(lat,lng) {
      let best=null, bestD=Infinity;
      for (const n of nodes.values()) {
        const d = haversine({lat,lng}, {lat:n.coord[0], lon:n.coord[1]});
        if (d<bestD){bestD=d; best=n;}
      }
      return best?.id || null;
    }
  };
}
