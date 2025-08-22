import { Router } from "express";

export const aisHub = Router();

function inBbox(lon: number, lat: number, bbox?: string) {
  if (!bbox) return true;
  const [minLon, minLat, maxLon, maxLat] = bbox.split(",").map(Number);
  return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
}

// caches last response to avoid hammering the API and for quick UX
let cache: any = null;
let cacheAt = 0;

aisHub.get("/recreational", async (_req, res) => {
  try {
    const now = Date.now();
    const pollMs = (Number(process.env.AIS_POLL_SEC || 30)) * 1000;

    if (cache && now - cacheAt < pollMs) {
      return res.json(cache);
    }

    const url = process.env.AIS_HUB_URL || "";
    if (!url) return res.status(503).json({ error: "AIS_HUB_URL not configured" });

    // For mock data, generate realistic AIS Hub format
    // For local mock data file
    if (url.startsWith("/")) {
      const fs = await import("fs");
      const path = await import("path");
      const filePath = path.join(process.cwd(), "public", url.substring(1));
      
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
        cache = data;
        cacheAt = now;
        return res.json(cache);
      }
    }

    // For mock data URL or generate mock data
    if (url.includes("mock") || url.includes("demo") || !url.startsWith("http")) {
      const mockData = generateMockAISData();
      cache = mockData;
      cacheAt = now;
      return res.json(cache);
    }
    
    // fetch AIS Hub JSON (paste full URL incl. key + params in .env)
    const fetch = (await import("node-fetch")).default;
    const r = await fetch(url, { timeout: 15000 as any });
    if (!r.ok) return res.status(r.status).send(await r.text());
    const raw = await r.json();

    // Normalize AIS Hub JSON format
    const bbox = process.env.AIS_BBOX;
    const features = (Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [])
      .map((v: any) => {
        const lat = Number(v.lat ?? v.latitude);
        const lon = Number(v.lon ?? v.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
        if (!inBbox(lon, lat, bbox)) return null;

        return {
          type: "Feature",
          properties: {
            mmsi: v.mmsi ?? v.MMSI ?? null,
            name: v.shipname ?? v.name ?? null,
            type: v.shiptype ?? v.type ?? "Fishing",
            speed: Number(v.speed ?? v.sog ?? 0),
            course: Number(v.course ?? v.cog ?? 0),
            heading: Number(v.heading ?? 0),
            destination: v.destination ?? null,
            callsign: v.callsign ?? null,
            imo: v.imo ?? null,
            timestamp: v.timestamp ?? v.time ?? v.lastSeen ?? null
          },
          geometry: { type: "Point", coordinates: [lon, lat] }
        };
      })
      .filter(Boolean);

    cache = { type: "FeatureCollection", features };
    cacheAt = now;
    res.json(cache);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

function generateMockAISData() {
  const bbox = process.env.AIS_BBOX?.split(",").map(Number) || [-76, 36, -69, 41.5];
  const [minLon, minLat, maxLon, maxLat] = bbox;
  
  const vessels = [];
  for (let i = 0; i < 25; i++) {
    const lon = minLon + Math.random() * (maxLon - minLon);
    const lat = minLat + Math.random() * (maxLat - minLat);
    
    vessels.push({
      type: "Feature",
      properties: {
        mmsi: 367000000 + Math.floor(Math.random() * 999999),
        name: `FISHING VESSEL ${i + 1}`,
        type: Math.random() > 0.7 ? "Pleasure Craft" : "Fishing",
        speed: Math.random() * 15,
        course: Math.random() * 360,
        heading: Math.random() * 360,
        destination: Math.random() > 0.5 ? "FISHING GROUNDS" : null,
        callsign: `WX${Math.floor(Math.random() * 9999)}`,
        imo: null,
        timestamp: new Date().toISOString()
      },
      geometry: { type: "Point", coordinates: [lon, lat] }
    });
  }
  
  return { type: "FeatureCollection", features: vessels };
}