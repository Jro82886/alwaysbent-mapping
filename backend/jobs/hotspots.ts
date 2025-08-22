import fs from "fs/promises";
import path from "path";

export async function generateEdgesAndHotspots() {
  try {
    // TODO: compute from SST/CHL + vessel density. For now: stub geometries.
    const edges = { 
      type: "FeatureCollection", 
      features: [
        {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [[-75.5, 39.0], [-75.0, 39.2], [-74.5, 39.1]]
          },
          properties: {
            gradient: 2.5,
            type: "sst_edge"
          }
        }
      ]
    };
    
    const hotspots = { 
      type: "FeatureCollection", 
      features: [
        {
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [-75.2, 39.1]
          },
          properties: {
            score: 85,
            valid_from: new Date().toISOString(),
            valid_to: new Date(Date.now() + 24*60*60*1000).toISOString()
          }
        }
      ]
    };
    
    const outDir = path.join(process.cwd(), "public-ai");
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(path.join(outDir, "edges_latest.geojson"), JSON.stringify(edges));
    await fs.writeFile(path.join(outDir, "hotspots_latest.geojson"), JSON.stringify(hotspots));
    
    return { 
      edgesUrl: "/public-ai/edges_latest.geojson", 
      hotspotsUrl: "/public-ai/hotspots_latest.geojson" 
    };
  } catch (error) {
    console.error('Error generating AI data:', error);
    throw new Error('Failed to generate AI data');
  }
}