import { Router } from "express";
import path from "path";
import { generateEdgesAndHotspots } from "../jobs/hotspots";

export const ai = Router();

ai.get("/refresh", async (_req, res) => {
  try {
    const result = await generateEdgesAndHotspots();
    res.json(result);
  } catch (error) {
    console.error("Error generating AI data:", error);
    res.status(500).json({ error: "Failed to generate AI data" });
  }
});

ai.get("/hotspots/latest", async (_req, res) => {
  try {
    const filePath = path.join(process.cwd(), "public-ai", "hotspots_latest.geojson");
    res.sendFile(filePath);
  } catch (error) {
    console.error("Error serving hotspots:", error);
    res.status(404).json({ error: "Hotspots file not found" });
  }
});

ai.get("/edges/latest", async (_req, res) => {
  try {
    const filePath = path.join(process.cwd(), "public-ai", "edges_latest.geojson");
    res.sendFile(filePath);
  } catch (error) {
    console.error("Error serving edges:", error);
    res.status(404).json({ error: "Edges file not found" });
  }
});