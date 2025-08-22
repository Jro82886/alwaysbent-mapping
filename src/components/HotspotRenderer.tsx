"use client";
import L from "leaflet";
import { colorForScore, HS_BREAKS, HS_COLORS } from "../lib/hotspot-style";

export function addHotspots(map: L.Map, gj: any) {
  const layer = L.geoJSON(gj, {
    style: (f: any) => ({
      color: colorForScore(f.properties?.score ?? 0),
      weight: 1,
      opacity: 1,
      fillOpacity: 0.35
    }),
    pointToLayer: (f, latlng) =>
      L.circleMarker(latlng, {
        radius: 5,
        color: colorForScore(f.properties?.score ?? 0),
        weight: 1,
        fillOpacity: 0.7
      }),
    onEachFeature: (f, l) => {
      const p = f.properties || {};
      l.bindPopup(
        `<b>Hotspot score:</b> ${p.score ?? "n/a"}<br/>` +
        `SST grad: ${p.sst_grad ?? "-"} | CHL grad: ${p.chl_grad ?? "-"}<br/>` +
        `Edges: ${p.edge_align ?? "-"} | Rec: ${p.vessel_rec ?? "-"} | Com: ${p.vessel_com ?? "-"}<br/>` +
        `${p.ts ? `Time: ${p.ts}` : ""}`
      );
    }
  }).addTo(map);

  // Create legend
  const div = L.DomUtil.create("div", "leaflet-control abfi");
  div.innerHTML = `<strong>Hotspots</strong><br/>` +
    HS_COLORS.map((c, i) => {
      const min = i === 0 ? 0 : HS_BREAKS[i - 1];
      const max = i < HS_BREAKS.length ? HS_BREAKS[i] : "100+";
      return `<div style="display:flex;align-items:center;gap:6px;margin:2px 0;">
        <span style="width:14px;height:14px;background:${c};display:inline-block;border:1px solid #333"></span>
        <span style="font:12px system-ui">${min}–${max}</span>
      </div>`;
    }).join("");

  const Control = L.Control.extend({ 
    onAdd: () => div, 
    onRemove: () => {} 
  });
  const legend = new Control({ position: "bottomright" });
  map.addControl(legend);

  return { layer, legend };
}

// Feature flag helper
export function flag(key: string) {
  return process.env[`NEXT_PUBLIC_${key}`] === "true";
}

// Safe fetch for vessel/hotspot data
export async function safeFetch(url: string) {
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) return null;
    const gj = await r.json();
    return Array.isArray(gj.features) ? gj.features : [];
  } catch {
    return null;
  }
}