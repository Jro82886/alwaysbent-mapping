// NOAA ArcGIS REST Service URLs for bathymetry and hydrographic data
export const ARCGIS_SERVICES = {
  bathymetry: {
    url: "https://gis.ngdc.noaa.gov/arcgis/rest/services/bag_bathymetry/ImageServer",
    name: "Bathymetry Relief",
    type: "imageMapLayer" as const,
    opacity: 0.6,
    zIndex: 200
  },
  contours: {
    url: "https://coast.noaa.gov/arcgis/rest/services/OceanReports/BathymetricContours/MapServer",
    name: "Bathymetric Contours", 
    type: "dynamicMapLayer" as const,
    opacity: 0.7,
    zIndex: 210
  },
  hydroSurvey: {
    url: "https://gis.ngdc.noaa.gov/arcgis/rest/services/web_mercator/nos_hydro_dynamic/MapServer",
    name: "Hydrographic Survey Coverage",
    type: "dynamicMapLayer" as const,
    opacity: 0.8,
    zIndex: 220
  },
  okeanos: {
    url: "https://gis.ngdc.noaa.gov/arcgis/rest/services/OceanExploration/OE_IOCM/MapServer",
    name: "Okeanos Explorer Coverage",
    type: "dynamicMapLayer" as const,
    opacity: 0.8,
    zIndex: 230
  }
} as const;

export type ArcGISServiceKey = keyof typeof ARCGIS_SERVICES;