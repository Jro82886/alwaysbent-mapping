// Helper to auto-pick the latest WMS time from GetCapabilities
export async function pickLatestTimeFromCaps(capsUrl: string) {
  try {
    const xml = await fetch(`${capsUrl}?service=WMS&request=GetCapabilities&version=1.3.0`, { 
      cache: "no-store" 
    }).then(r => r.text());
    
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const dim = doc.querySelector("Dimension[name='time'], Extent[name='time']");
    
    if (!dim?.textContent) return undefined;
    
    const raw = dim.textContent.trim();
    if (raw.includes("/")) return raw.split("/")[1]; // end of range
    
    const items = raw.split(",").map(s => s.trim()).filter(Boolean);
    return items[items.length - 1]; // last (latest)
  } catch (error) {
    console.warn("Failed to get latest time from WMS capabilities:", error);
    return undefined;
  }
}

// Safe layer addition with retries and timeout
export async function safeAddLayer<T extends L.Layer>(
  build: () => Promise<T> | T,
  addTo: (layer: T) => void,
  label: string,
  opts: { retries?: number; timeoutMs?: number; onFail?: (err: any) => void } = {}
) {
  const retries = opts.retries ?? 1;
  const timeoutMs = opts.timeoutMs ?? 12000;

  function withTimeout<P>(p: Promise<P>) {
    return new Promise<P>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);
      p.then(v => { clearTimeout(t); resolve(v); }).catch(e => { clearTimeout(t); reject(e); });
    });
  }

  let lastErr: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const layer = await withTimeout(Promise.resolve(build()));
      addTo(layer);
      console.info(`[layers] ${label}: added (attempt ${attempt + 1}/${retries + 1})`);
      return layer;
    } catch (e) {
      lastErr = e;
      console.warn(`[layers] ${label}: failed attempt ${attempt + 1}/${retries + 1}`, e);
      await new Promise(r => setTimeout(r, 600));
    }
  }
  opts.onFail?.(lastErr);
  throw lastErr;
}