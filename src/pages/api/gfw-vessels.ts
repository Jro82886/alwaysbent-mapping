import type { NextApiRequest, NextApiResponse } from 'next';

interface Vessel {
  id: string;
  lat: number;
  lon: number;
  vessel_name?: string;
  flag?: string;
  vessel_type?: string;
  speed?: number;
  course?: number;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bbox } = req.query;
    
    if (!bbox || typeof bbox !== 'string') {
      return res.status(400).json({ error: 'bbox parameter required' });
    }

    // Parse bbox: west,south,east,north
    const [west, south, east, north] = bbox.split(',').map(Number);
    
    if ([west, south, east, north].some(isNaN)) {
      return res.status(400).json({ error: 'Invalid bbox format' });
    }

    console.log(`🐟 GFW Vessels API called for bbox: ${bbox}`);

    // Demo vessels for now - replace with actual GFW API call
    const demoVessels: Vessel[] = [
      { 
        id: '1', 
        lat: Math.max(south, Math.min(north, 39.5)), 
        lon: Math.max(west, Math.min(east, -74.0)), 
        vessel_name: 'Atlantic Fisher', 
        flag: 'US', 
        vessel_type: 'Fishing', 
        speed: 8.5, 
        course: 180 
      },
      { 
        id: '2', 
        lat: Math.max(south, Math.min(north, 39.3)), 
        lon: Math.max(west, Math.min(east, -73.8)), 
        vessel_name: 'Ocean Hunter', 
        flag: 'CA', 
        vessel_type: 'Trawler', 
        speed: 12.2, 
        course: 90 
      },
      { 
        id: '3', 
        lat: Math.max(south, Math.min(north, 39.7)), 
        lon: Math.max(west, Math.min(east, -74.2)), 
        vessel_name: 'Sea Explorer', 
        flag: 'US', 
        vessel_type: 'Research', 
        speed: 6.1, 
        course: 270 
      }
    ].filter(vessel => 
      vessel.lat >= south && vessel.lat <= north && 
      vessel.lon >= west && vessel.lon <= east
    );

    res.status(200).json({ 
      vessels: demoVessels,
      count: demoVessels.length,
      bbox: { west, south, east, north }
    });

  } catch (error) {
    console.error('GFW Vessels API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}