// GridOverlay.ts
import type MapView from "@arcgis/core/views/MapView.js";

export async function addGridOverlay(view: MapView, stepDeg = 1) {
  // Dynamic imports to avoid build issues
  const [
    { default: GraphicsLayer },
    { default: Graphic },
    { default: Extent },
    { default: TextSymbol },
    { default: SimpleLineSymbol }
  ] = await Promise.all([
    import("@arcgis/core/layers/GraphicsLayer.js"),
    import("@arcgis/core/Graphic.js"),
    import("@arcgis/core/geometry/Extent.js"),
    import("@arcgis/core/symbols/TextSymbol.js"),
    import("@arcgis/core/symbols/SimpleLineSymbol.js")
  ]);

  // one graphics layer for lines, one for labels (keeps labels above)
  const gridLines = new GraphicsLayer({ id: "grid-lines", listMode: "hide" });
  const gridLabels = new GraphicsLayer({ id: "grid-labels", listMode: "hide" });
  view.map.addMany([gridLines, gridLabels]);

  const lineSym = new SimpleLineSymbol({ width: 1 });
  const thickSym = new SimpleLineSymbol({ width: 2 }); // every 5°
  const labelSym = (text: string) => new TextSymbol({
    text, haloColor: "white", haloSize: 1, font: { size: 10 }
  });

  function draw() {
    if (!view.extent) return;
    gridLines.removeAll();
    gridLabels.removeAll();

    // Work in WGS84 for clean degrees, then project to view SR
    const e4326 = Extent.fromJSON({
      xmin: Math.max(-180, view.extent.center.longitude - 90),
      xmax: Math.min(180, view.extent.center.longitude + 90),
      ymin: Math.max(-90, view.extent.center.latitude - 90),
      ymax: Math.min(90, view.extent.center.latitude + 90),
      spatialReference: { wkid: 4326 }
    });

    const lonMin = Math.floor(e4326.xmin);
    const lonMax = Math.ceil(e4326.xmax);
    const latMin = Math.floor(e4326.ymin);
    const latMax = Math.ceil(e4326.ymax);

    // Vertical (longitude) lines
    for (let lon = lonMin; lon <= lonMax; lon += stepDeg) {
      const path = [[lon, latMin], [lon, latMax]];
      const g = new Graphic({
        geometry: { type: "polyline", paths: [path], spatialReference: { wkid: 4326 } },
        symbol: (lon % 5 === 0) ? thickSym : lineSym
      });
      gridLines.add(g);
      // Label at top edge
      const label = new Graphic({
        geometry: { type: "point", longitude: lon, latitude: latMax, spatialReference: { wkid: 4326 } },
        symbol: labelSym(`${lon}°`)
      });
      gridLabels.add(label);
    }

    // Horizontal (latitude) lines
    for (let lat = latMin; lat <= latMax; lat += stepDeg) {
      const path = [[lonMin, lat], [lonMax, lat]];
      const g = new Graphic({
        geometry: { type: "polyline", paths: [path], spatialReference: { wkid: 4326 } },
        symbol: (lat % 5 === 0) ? thickSym : lineSym
      });
      gridLines.add(g);
      // Label at left edge
      const label = new Graphic({
        geometry: { type: "point", longitude: lonMin, latitude: lat, spatialReference: { wkid: 4326 } },
        symbol: labelSym(`${lat}°`)
      });
      gridLabels.add(label);
    }
  }

  // draw initially and whenever the view changes
  let raf = 0;
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  view.watch(["extent", "width", "height", "rotation"], schedule);

  // expose helpers to draw boxes you want to compare
  function drawBoxWGS84(ext: any, label = "") {
    const ring = [
      [ext.xmin, ext.ymin], [ext.xmax, ext.ymin],
      [ext.xmax, ext.ymax], [ext.xmin, ext.ymax], [ext.xmin, ext.ymin],
    ];
    gridLines.add(new Graphic({
      geometry: { type: "polygon", rings: [ring], spatialReference: { wkid: 4326 } },
      symbol: { type: "simple-fill", color: [0, 0, 0, 0], outline: { width: 2 } } as any
    }));
    if (label) {
      gridLabels.add(new Graphic({
        geometry: { type: "point", longitude: ext.xmin, latitude: ext.ymax, spatialReference: { wkid: 4326 } },
        symbol: new TextSymbol({ text: label, haloColor: "white", haloSize: 1, font: { size: 12 } })
      }));
    }
  }

  return { gridLines, gridLabels, draw, drawBoxWGS84 };
}