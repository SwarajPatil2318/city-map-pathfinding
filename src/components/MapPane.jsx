import { MapContainer, TileLayer, Polyline, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const cyan = { color: "rgb(69,243,255)", weight: 4, opacity: 0.9 };
const lime = { color: "rgb(155,255,116)", weight: 4, opacity: 0.9 };
const traceA = { color: "rgba(69,243,255,.25)", weight: 8 };
const traceB = { color: "rgba(155,255,116,.25)", weight: 8 };

// generic small circle marker
const icon = new L.DivIcon({ className:'', html:'<div style="width:11px;height:11px;border-radius:50%;background:#fff;border:2px solid #3ad5ff"></div>' });

function Clicker({onClick, enabled}) {
  useMapEvents({
    click(e){ if (enabled) onClick(e.latlng); }
  });
  return null;
}

export default function MapPane({
  title, color, pathPoints, ghostPoints, start, end, onMapClick, clickEnabled
}) {
  return (
    <div className="card">
      <div className="cardHead">
        <div className="metric"><b>{title}</b></div>
        <div className="legend">
          <span className="badge"><span className={`dot ${color==='cyan'?'a':'b'}`}></span> Path</span>
        </div>
      </div>

      <MapContainer
        center={[41.9028, 12.4964]} zoom={12} className="map"
        scrollWheelZoom={true} preferCanvas={true} attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {ghostPoints?.length>1 && (
          <Polyline positions={ghostPoints} pathOptions={color==='cyan'?traceA:traceB}/>
        )}
        {pathPoints?.length>1 && (
          <Polyline positions={pathPoints} pathOptions={color==='cyan'?cyan:lime}/>
        )}

        {start && <Marker position={start} icon={icon}/>}
        {end && <Marker position={end} icon={icon}/>}
        <Clicker enabled={clickEnabled} onClick={onMapClick}/>
      </MapContainer>
    </div>
  );
}
