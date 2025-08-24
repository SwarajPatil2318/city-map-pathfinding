export default function Controls({mode, setMode, speed, setSpeed, onRun, onReset, ready}) {
  return (
    <div className="toolbar">
      <select className="select" value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="setStart">Click to set START</option>
        <option value="setEnd">Click to set END</option>
        <option value="pan">Pan map</option>
      </select>

      <label className="speed">Animation speed:
        <input type="range" min="50" max="800" step="10"
               value={speed} onChange={e=>setSpeed(+e.target.value)} />
      </label>

      <button className="btn primary" onClick={onRun} disabled={!ready}>Run A* vs Dijkstra</button>
      <button className="btn" onClick={onReset}>Reset</button>
    </div>
  );
}
