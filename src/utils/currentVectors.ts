// Derive current arrow layer from U/V components at 32px grid
export interface CurrentVector {
  x: number;
  y: number;
  u: number; // east-west component
  v: number; // north-south component
  magnitude: number;
  direction: number; // degrees from north
}

export interface CurrentVectorField {
  vectors: CurrentVector[];
  gridSpacing: number;
  bounds: [number, number, number, number];
}

export function deriveCurrentVectors(
  uData: number[][],
  vData: number[][],
  bounds: [number, number, number, number],
  gridSpacing: number = 32
): CurrentVectorField {
  const [west, south, east, north] = bounds;
  const vectors: CurrentVector[] = [];
  
  const height = uData.length;
  const width = uData[0]?.length || 0;
  
  if (height === 0 || width === 0) {
    return { vectors: [], gridSpacing, bounds };
  }

  // Calculate step size based on grid spacing
  const stepX = Math.max(1, Math.floor(width / (window.innerWidth / gridSpacing)));
  const stepY = Math.max(1, Math.floor(height / (window.innerHeight / gridSpacing)));

  for (let y = 0; y < height; y += stepY) {
    for (let x = 0; x < width; x += stepX) {
      const u = uData[y]?.[x];
      const v = vData[y]?.[x];
      
      if (u !== undefined && v !== undefined && !isNaN(u) && !isNaN(v)) {
        const magnitude = Math.sqrt(u * u + v * v);
        const direction = (Math.atan2(u, v) * 180 / Math.PI + 360) % 360;
        
        // Convert grid coordinates to geographic coordinates
        const lon = west + (x / width) * (east - west);
        const lat = north - (y / height) * (north - south);
        
        vectors.push({
          x: lon,
          y: lat,
          u,
          v,
          magnitude,
          direction
        });
      }
    }
  }

  return { vectors, gridSpacing, bounds };
}

export function getCurrentArrowStyle(vector: CurrentVector): {
  rotation: number;
  length: number;
  color: string;
  opacity: number;
} {
  const maxMagnitude = 2.0; // m/s
  const minMagnitude = 0.1; // m/s
  
  const normalizedMagnitude = Math.min(vector.magnitude / maxMagnitude, 1.0);
  const length = Math.max(8, normalizedMagnitude * 24);
  
  // Color based on magnitude: blue (slow) to red (fast)
  const hue = (1 - normalizedMagnitude) * 240; // 240 = blue, 0 = red
  const color = `hsl(${hue}, 70%, 50%)`;
  
  const opacity = vector.magnitude < minMagnitude ? 0.3 : 0.8;
  
  return {
    rotation: vector.direction,
    length,
    color,
    opacity
  };
}