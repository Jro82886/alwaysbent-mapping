import express from "express";
import cors from "cors";
import { getLastTenTimes, loadVessels } from "./feeds";
import { kvGet, kvSet } from "./cache";
import proxy from "./proxy";
import { aisHub } from "./routes/aisHub";
import { gfw } from "./routes/gfw";
import { ai } from "./routes/ai";
import { secure } from "./routes/secure";
import { depth } from "./routes/depth";
import { generateEdgesAndHotspots } from "./jobs/hotspots";
import "./hotspots.worker"; // Initialize hotspot generation

const app = express();

app.use(cors());
app.use((req,res,next)=>{ console.log('[REQ]', req.method, req.url); next(); });
app.use(express.json());
app.use(express.static('frontend'));

// WMS Proxy endpoint
app.get("/api/wms/get", proxy);

// Legacy proxy endpoint for backward compatibility
app.get("/proxy", proxy);

// AIS Hub endpoints
app.use("/api/ais", aisHub);

// GFW endpoints  
app.use("/api/gfw", gfw);

// AI endpoints
app.use("/api/ai", ai);

// Secure proxy endpoints
app.use("/api/secure", secure);

// Depth identification endpoints
app.use("/api/depth", depth);

// WMS TIME endpoint
app.get("/api/wms/times", async (req, res) => {
  const { capsUrl, layerName, limit = "10" } = req.query as any;
  if (!capsUrl || !layerName) {
    return res.status(400).json({ error: "capsUrl and layerName required" });
  }
  
  try {
    const times = await getLastTenTimes(capsUrl, layerName);
    res.json({ times: times.slice(0, Number(limit) || 10) });
  } catch (error) {
    console.error('Error fetching times:', error);
    res.status(500).json({ error: "Failed to fetch times" });
  }
});

// Vessel endpoints
app.get("/api/vessels/rec", async (_req, res) => {
  try {
    const vessels = await loadVessels(process.env.AIS_REC_URL || '');
    res.json(vessels);
  } catch (error) {
    console.error('Error loading recreational vessels:', error);
    res.status(500).json({ error: "Failed to load vessels" });
  }
});

app.get("/api/vessels/commercial", async (_req, res) => {
  try {
    const vessels = await loadVessels(process.env.GFW_COMMERCIAL_URL || '');
    res.json(vessels);
  } catch (error) {
    console.error('Error loading commercial vessels:', error);
    res.status(500).json({ error: "Failed to load vessels" });
  }
});

// Hotspot endpoints
app.get("/api/hotspots/current.geojson", async (_req, res) => {
  const hotspots = await kvGet("hotspots:current") || { type: "FeatureCollection", features: [] };
  res.json(hotspots);
});

app.get("/api/hotspots/future.geojson", async (_req, res) => {
  const hotspots = await kvGet("hotspots:future") || { type: "FeatureCollection", features: [] };
  res.json(hotspots);
});

// User preferences endpoints
app.get("/api/prefs", async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default';
  const prefs = await kvGet(`prefs:${userId}`) || {
    activeLayerId: "sst_masked",
    opacity: 0.75,
    timeIdx: 0,
    extent: [-75, 39, -73, 41]
  };
  res.json(prefs);
});

app.post("/api/prefs", async (req, res) => {
  const userId = req.headers['x-user-id'] || 'default';
  await kvSet(`prefs:${userId}`, req.body, 86400); // 24 hour TTL
  res.json({ success: true });
});

// Initialize AI data generation and schedule hourly updates
generateEdgesAndHotspots().catch(console.error);
setInterval(() => generateEdgesAndHotspots().catch(console.error), 60*60*1000);

// Error handling middleware
app.use((err: any, _req: any, res: any, _next: any) => {
  const status = err.status || 500;
  res.status(status).json({ 
    error: "internal_error", 
    message: err.message || "Something went wrong" 
  });
});
// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`ABFI backend up on port ${port}`);
});