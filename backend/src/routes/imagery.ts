import express from "express";
import fetch from "node-fetch";

const router = express.Router();

// Proxy ArcGIS/Amentum imagery (keeps keys secret)
router.get("/secure/get", async (req, res) => {
  const { url, token } = req.query;
  if (!url) return res.status(400).send("Missing URL");

  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const resp = await fetch(String(url), { headers });
    const buf = await resp.arrayBuffer();
    res.set("Content-Type", "image/png");
    res.send(Buffer.from(buf));
  } catch (error) {
    res.status(502).send("Proxy error");
  }
});

// Depth identification
router.get("/depth/point", async (req, res) => {
  const { lon, lat } = req.query;
  if (!lon || !lat) return res.status(400).send("Missing coords");
  
  // TODO: call ArcGIS Identify API against Amentum service
  res.json({ lon, lat, depth_m: null, depth_fathoms: null });
});

export default router;