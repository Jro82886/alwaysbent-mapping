#!/usr/bin/env bash
set -euo pipefail

GS=http://localhost:8080/geoserver
AUTH=admin:geoserver
WS=alwaysbent

wait() {
  echo "Waiting for GeoServer…"
  for i in {1..60}; do curl -sf "$GS/web/" >/dev/null && break; sleep 2; done
}

wait

# Workspace
curl -sf -u $AUTH -H "Content-Type: application/json" \
  -d '{"workspace":{"name":"'"$WS"'"}}' \
  -XPOST "$GS/rest/workspaces" || true

add_store () {
  local STORE=$1 URL=$2
  curl -sf -u $AUTH -H "Content-Type: application/json" \
    -d '{"wmsStore":{"name":"'"$STORE"'","type":"WMS","enabled":true,"workspace":"'"$WS"'","capabilitiesURL":"'"$URL"'"}}' \
    -XPOST "$GS/rest/workspaces/$WS/wmsstores" >/dev/null
}

pub_layer () {
  local STORE=$1 LAYER=$2
  curl -sf -u $AUTH -H "Content-Type: application/json" \
    -d '{"wmsLayer":{"name":"'"$LAYER"'","nativeName":"'"$LAYER"'"}}' \
    -XPOST "$GS/rest/workspaces/$WS/wmsstores/$STORE/wmslayers" >/dev/null
  curl -sf -u $AUTH -H "Content-Type: application/json" \
    -d '{"layer":{"enabled":true,"advertised":true}}' \
    -XPUT "$GS/rest/layers/$WS:$LAYER" >/dev/null
}

# Rutgers / NOAA stores (capabilities URLs)
add_store rutgers_chl  "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/chl_masked.nc?service=WMS&request=GetCapabilities"
add_store rutgers_sst  "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/sst/AVHRR?service=WMS&request=GetCapabilities"
add_store cw_mur_sst   "https://coastwatch.pfeg.noaa.gov/erddap/wms/jplMURSST41/request?service=WMS&request=GetCapabilities"
add_store cw_chl       "https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chla1day/request?service=WMS&request=GetCapabilities"
add_store rtofs_sst    "https://nomads.ncep.noaa.gov/thredds/wms/RTOFS/Global_2D/Forecast?service=WMS&request=GetCapabilities"

# Publish layers (remote layer names)
pub_layer rutgers_chl  chlor_a
pub_layer rutgers_sst  sst
pub_layer cw_mur_sst   analysed_sst
pub_layer cw_chl       chlorophyll
pub_layer rtofs_sst    sea_surface_temperature

echo "GeoServer ready at $GS/wms   (workspace: $WS)"