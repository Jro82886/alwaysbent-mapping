declare const require: any;

export async function initializeMap(): Promise<any> {
  return new Promise((resolve, reject) => {
    require([
      "esri/Map",
      "esri/views/MapView"
    ], async (Map: any, MapView: any) => {
      try {
        // Create map with oceans basemap and bathymetry
        const map = new Map({
          basemap: "oceans"
        });

        // Create map view
        // Create map view with EPSG:3857 spatial reference
        const view = new MapView({
          container: "map-container",
          map: map,
          zoom: 8,
          center: [-74, 40], // Default to NY/NJ coast
          spatialReference: { wkid: 3857 } // Web Mercator
        });

        await view.when();

        // Load other managers after view is ready
        const { WMSManager } = await import('./wms');
        const { VesselManager } = await import('./vessels');
        const { HotspotManager } = await import('./hotspots');
        const { UIManager } = await import('./ui');
        const { appState } = await import('./state');

        // Initialize managers
        const wmsManager = new WMSManager(view);
        const vesselManager = new VesselManager(view);
        const hotspotManager = new HotspotManager(view);
        
        // Initialize UI
        new UIManager(wmsManager, vesselManager, hotspotManager);

        // Restore state
        const state = appState.getState();
        
        // Show default layer
        await wmsManager.showLayer(state.activeLayerId);
        wmsManager.setOpacity(state.activeLayerId, state.opacity);
        wmsManager.setTimeIndex(state.activeLayerId, state.timeIdx);

        // Set extent if available
        if (state.extent && state.extent.length === 4) {
          await view.goTo({
            extent: {
              xmin: state.extent[0],
              ymin: state.extent[1],
              xmax: state.extent[2],
              ymax: state.extent[3],
              spatialReference: { wkid: 4326 }
            }
          });
        } else {
          // Try to geolocate user
          try {
            const position = await getCurrentPosition();
            await view.goTo({
              center: [position.coords.longitude, position.coords.latitude],
              zoom: 10
            });
          } catch (error) {
            console.log('Geolocation not available, using default extent');
          }
        }

        // Save extent changes
        view.watch('extent', (extent: any) => {
          if (extent) {
            appState.updateState({
              extent: [extent.xmin, extent.ymin, extent.xmax, extent.ymax]
            });
          }
        });

        resolve(view);
      } catch (error) {
        reject(error);
      }
    });
  });
}

function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10000,
      enableHighAccuracy: false
    });
  });
}