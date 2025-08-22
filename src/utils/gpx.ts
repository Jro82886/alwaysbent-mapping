export function gpxForPoint(name: string, lat: number, lon: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Always Bent Fishing Intelligence">
  <metadata>
    <name>${name}</name>
    <desc>Waypoint exported from ABFI</desc>
  </metadata>
  <wpt lat="${lat}" lon="${lon}">
    <name>${name}</name>
    <desc>Fishing waypoint</desc>
    <type>Fishing</type>
  </wpt>
</gpx>`;
}

export function downloadGPX(name: string, lat: number, lon: number): void {
  const gpxContent = gpxForPoint(name, lat, lon);
  const blob = new Blob([gpxContent], { type: "application/gpx+xml" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/\s+/g, '_')}.gpx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

export function gpxForRoute(name: string, waypoints: Array<{lat: number, lon: number, name?: string}>): string {
  const waypointElements = waypoints.map((wp, i) => 
    `  <wpt lat="${wp.lat}" lon="${wp.lon}">
    <name>${wp.name || `Waypoint ${i + 1}`}</name>
  </wpt>`
  ).join('\n');

  const routePoints = waypoints.map(wp => 
    `    <rtept lat="${wp.lat}" lon="${wp.lon}" />`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Always Bent Fishing Intelligence">
  <metadata>
    <name>${name}</name>
    <desc>Route exported from ABFI</desc>
  </metadata>
${waypointElements}
  <rte>
    <name>${name}</name>
${routePoints}
  </rte>
</gpx>`;
}

export function downloadRoute(name: string, waypoints: Array<{lat: number, lon: number, name?: string}>): void {
  const gpxContent = gpxForRoute(name, waypoints);
  const blob = new Blob([gpxContent], { type: "application/gpx+xml" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/\s+/g, '_')}_route.gpx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}