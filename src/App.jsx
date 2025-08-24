import { useEffect, useMemo, useRef, useState } from "react";
import MapPane from "./components/MapPane.jsx";
import Controls from "./components/Controls.jsx";
import { buildGraph } from "./utils/geojsonGraph.js";
import { dijkstra } from "./utils/dijkstra.js";
import { astar } from "./utils/astar.js";

export default function App() {
  const [mode,setMode] = useState("setStart");
  const [speed,setSpeed] = useState(220); // ms per segment drawn
  const [start,setStart] = useState(null);
  const [end,setEnd] = useState(null);

  const [graph,setGraph] = useState(null);
  const [status,setStatus] = useState("Loading road network…");
  const [aRes,setARes] = useState({timeMs:0});
  const [dRes,setDRes] = useState({timeMs:0});

  const [aPath,setAPath] = useState([]);     // animated positions for A*
  const [dPath,setDPath] = useState([]);     // animated positions for Dijkstra
  const [aGhost,setAGhost] = useState([]);   // full path (ghost trace)
  const [dGhost,setDGhost] = useState([]);

  const animRef = useRef({});

  // load GeoJSON roads
  useEffect(()=>{
    (async ()=>{
      try {
        const res = await fetch('/data/rome-sample.geojson');
        const gj = await res.json();
        const g = buildGraph(gj);
        setGraph(g);
        setStatus(`Loaded ${g.nodes.size.toLocaleString()} nodes from roads`);
      } catch(e) {
        console.error(e);
        setStatus("Failed to load GeoJSON");
      }
    })();
  },[]);

  const clickHandler = (latlng) => {
    if (mode === 'setStart') setStart([latlng.lat, latlng.lng]);
    else if (mode === 'setEnd') setEnd([latlng.lat, latlng.lng]);
  };

  const ready = !!(graph && start && end);

  const animatePath = (fullIds, setDrawn, setGhost, colorKey) => {
    setGhost(fullIds.map(id => graph.nodes.get(id).coord));
    setDrawn([]);
    let i = 0;
    clearInterval(animRef.current[colorKey]);
    animRef.current[colorKey] = setInterval(()=>{
      i++;
      setDrawn(prev => {
        const upto = fullIds.slice(0, Math.min(i, fullIds.length))
                           .map(id => graph.nodes.get(id).coord);
        return upto;
      });
      if (i >= fullIds.length) clearInterval(animRef.current[colorKey]);
    }, speed);
  };

  const run = async () => {
    if (!ready) return;

    // map start/end to nearest road graph nodes
    const sId = graph.nearestId(start[0], start[1]);
    const eId = graph.nearestId(end[0], end[1]);

    // A*
    const a = astar(graph, sId, eId);
    setARes(a);
    animatePath(a.path, setAPath, setAGhost, 'a');

    // Dijkstra
    const d = dijkstra(graph, sId, eId);
    setDRes(d);
    animatePath(d.path, setDPath, setDGhost, 'd');
  };

  const reset = () => {
    setStart(null); setEnd(null);
    setAPath([]); setDPath([]); setAGhost([]); setDGhost([]);
    setARes({timeMs:0}); setDRes({timeMs:0});
  };

  const fmt = ms => ms ? `${(ms/1000).toFixed(2)} s` : '—';

  return (
    <>
      <div className="header">
        <div>
          <h1>Two algorithms racing to a spot in Rome</h1>
          <small>{status}</small>
        </div>
        <Controls
          mode={mode} setMode={setMode}
          speed={speed} setSpeed={setSpeed}
          onRun={run} onReset={reset} ready={ready}
        />
      </div>

      <div className="container">
        <div className="grid">
          <div className="card">
            <div className="cardHead">
              <div className="metric">
                <b>A* Search</b>
                <span className="tip">Heuristic guided</span>
              </div>
              <div className="metric">
                <small>Time</small>
                <b>{fmt(aRes.timeMs)}</b>
              </div>
            </div>
            <MapPane
              title="A*"
              color="cyan"
              pathPoints={aPath}
              ghostPoints={aGhost}
              start={start}
              end={end}
              clickEnabled={true}
              onMapClick={clickHandler}
            />
            <div className="notice">Click the map to set <b>start</b> (mode: “Click to set START”), switch to “END”, then <b>Run</b>.</div>
          </div>

          <div className="card">
            <div className="cardHead">
              <div className="metric">
                <b>Dijkstra</b>
                <span className="tip">Explores blindly</span>
              </div>
              <div className="metric">
                <small>Time</small>
                <b>{fmt(dRes.timeMs)}</b>
              </div>
            </div>
            <MapPane
              title="Dijkstra"
              color="lime"
              pathPoints={dPath}
              ghostPoints={dGhost}
              start={start}
              end={end}
              clickEnabled={false}   // use left map for clicks
              onMapClick={()=>{}}
            />
            <div className="notice">Same start/end mirrored here for a clean side-by-side comparison.</div>
          </div>
        </div>
      </div>
    </>
  );
}
