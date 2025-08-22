// Sobel edge detection fallback for SST and Chlorophyll data
export interface EdgeDetectionParams {
  data: number[][];
  threshold?: number;
  kernelSize?: number;
}

export interface EdgeResult {
  edges: number[][];
  magnitude: number[][];
  direction: number[][];
}

// Sobel operators for edge detection
const SOBEL_X = [
  [-1, 0, 1],
  [-2, 0, 2], 
  [-1, 0, 1]
];

const SOBEL_Y = [
  [-1, -2, -1],
  [0, 0, 0],
  [1, 2, 1]
];

export function applySobelFilter(params: EdgeDetectionParams): EdgeResult {
  const { data, threshold = 0.1, kernelSize = 3 } = params;
  const height = data.length;
  const width = data[0]?.length || 0;
  
  if (height === 0 || width === 0) {
    return {
      edges: [],
      magnitude: [],
      direction: []
    };
  }

  const magnitude: number[][] = [];
  const direction: number[][] = [];
  const edges: number[][] = [];

  for (let y = 0; y < height; y++) {
    magnitude[y] = [];
    direction[y] = [];
    edges[y] = [];
    
    for (let x = 0; x < width; x++) {
      if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
        magnitude[y][x] = 0;
        direction[y][x] = 0;
        edges[y][x] = 0;
        continue;
      }

      let gx = 0;
      let gy = 0;

      // Apply Sobel operators
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixel = data[y + ky][x + kx] || 0;
          gx += pixel * SOBEL_X[ky + 1][kx + 1];
          gy += pixel * SOBEL_Y[ky + 1][kx + 1];
        }
      }

      const mag = Math.sqrt(gx * gx + gy * gy);
      const dir = Math.atan2(gy, gx);

      magnitude[y][x] = mag;
      direction[y][x] = dir;
      edges[y][x] = mag > threshold ? mag : 0;
    }
  }

  return { edges, magnitude, direction };
}

export function detectThermalFronts(sstData: number[][], threshold = 0.5): number[][] {
  const result = applySobelFilter({ data: sstData, threshold });
  return result.edges;
}

export function detectChlorophyllEdges(chlData: number[][], threshold = 0.1): number[][] {
  const result = applySobelFilter({ data: chlData, threshold });
  return result.edges;
}