export const WMS = {
  // Rutgers ERDDAP MUR SST (1km)
  sst: {
    base: "https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request",
    layer: "jplMURSST41:analysed_sst",
  },
  // NOAA CoastWatch ERDDAP VIIRS chlorophyll (daily)
  chl: {
    base: "https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request",
    layer: "erdVH3chla1day:chla",
  },
};

export const ARCGIS = {
  bathyRelief:   "https://gis.ngdc.noaa.gov/arcgis/rest/services/bag_bathymetry/ImageServer",
  bathyContours: "https://coast.noaa.gov/arcgis/rest/services/OceanReports/BathymetricContours/MapServer",
  hydroSurvey:   "https://gis.ngdc.noaa.gov/arcgis/rest/services/web_mercator/nos_hydro_dynamic/MapServer",
};