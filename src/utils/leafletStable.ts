import L from 'leaflet';

export function debounceRAF(fn: (...args: any[]) => void) {
  let raf = 0;
  return (...args: any[]) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => fn(...args));
  };
}

export function boundsKey(bounds: L.LatLngBounds): string {
  const padded = bounds.pad ? bounds.pad(0) : bounds;
  return `${padded.getWest()},${padded.getSouth()},${padded.getEast()},${padded.getNorth()}`;
}

export function attachStableHandlers(
  map: L.Map, 
  onMoveEnd: (bboxKey: string) => Promise<void> | void
) {
  let lastKey = "";
  let busy = false;
  
  const safeOnMove = debounceRAF(() => {
    if (busy) return;
    const k = boundsKey(map.getBounds());
    if (k === lastKey) return;
    lastKey = k;
    busy = true;
    
    Promise.resolve(onMoveEnd(k))
      .catch(console.error)
      .finally(() => { busy = false; });
  });

  map.on("moveend", safeOnMove);
  return () => map.off("moveend", safeOnMove);
}

export function updateWmsLayer(layer: L.TileLayer.WMS, params: any) {
  const current = (layer as any).wmsParams || {};
  let changed = false;
  
  for (const key in params) {
    if (String(current[key]) !== String(params[key])) {
      changed = true;
      break;
    }
  }
  
  if (changed) {
    layer.setParams(params, false);
  }
}

export function safeFitBounds(map: L.Map, bounds: L.LatLngBounds, options?: L.FitBoundsOptions) {
  const current = map.getBounds();
  if (current.equals(bounds)) return;
  
  map.fitBounds(bounds, { animate: false, ...options });
}