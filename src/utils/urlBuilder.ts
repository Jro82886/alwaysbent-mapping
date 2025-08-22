// URL builder utilities that work in both client and server environments
// Avoids using window object for better SSR/testing compatibility

export function getBaseUrl(): string {
  // In browser environment
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  // In server/test environment
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  
  if (process.env.NODE_ENV === 'production') {
    return 'https://alwaysbent.com'; // fallback production URL
  }
  
  return 'http://localhost:3000'; // development fallback
}

export function buildSecureProxyUrl(targetUrl: string, params?: Record<string, string>): string {
  const base = new URL("/api/secure/get", getBaseUrl());
  base.searchParams.set("url", targetUrl);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      base.searchParams.set(key, value);
    });
  }
  
  return base.toString();
}

export function buildWmsProxyUrl(
  wmsUrl: string,
  layers: string,
  bbox: [number, number, number, number],
  width: number,
  height: number,
  time?: Date
): string {
  const [xmin, ymin, xmax, ymax] = bbox;
  
  const params: Record<string, string> = {
    SERVICE: "WMS",
    VERSION: "1.3.0",
    REQUEST: "GetMap",
    CRS: "EPSG:3857",
    // WMS 1.3.0 order for EPSG:3857 (projected CRS)
    BBOX: [ymin, xmin, ymax, xmax].join(","),
    WIDTH: String(Math.round(width)),
    HEIGHT: String(Math.round(height)),
    LAYERS: layers,
    STYLES: "",
    FORMAT: "image/png",
    TRANSPARENT: "TRUE"
  };
  
  if (time) {
    params.TIME = time.toISOString();
  }
  
  return buildSecureProxyUrl(wmsUrl, params);
}

export function buildEsriProxyUrl(
  serviceUrl: string,
  bbox: [number, number, number, number],
  width: number,
  height: number,
  options: {
    time?: Date;
    mosaicRule?: any;
    renderingRule?: any;
    token?: string;
    dpr?: number;
  } = {}
): string {
  const [xmin, ymin, xmax, ymax] = bbox;
  const { time, mosaicRule, renderingRule, token, dpr = 1 } = options;
  
  // Clamp size to avoid huge requests
  const maxSize = 4096;
  const w = Math.min(Math.round(width * dpr), maxSize);
  const h = Math.min(Math.round(height * dpr), maxSize);
  
  const params: Record<string, string> = {
    f: "image",
    bbox: [xmin, ymin, xmax, ymax].join(","),
    bboxSR: "3857",
    imageSR: "3857",
    size: `${w},${h}`,
    format: "png32",
    transparent: "true"
  };
  
  if (time) params.time = String(time.getTime());
  if (mosaicRule) params.mosaicRule = JSON.stringify(mosaicRule);
  if (renderingRule) params.renderingRule = JSON.stringify(renderingRule);
  if (token) params.token = token;
  
  return buildSecureProxyUrl(`${serviceUrl}/exportImage`, params);
}