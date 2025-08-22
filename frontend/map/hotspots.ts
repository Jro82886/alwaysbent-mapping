declare const require: any;

export class HotspotManager {
  private view: any;
  private currentLayer: any = null;
  private futureLayer: any = null;

  constructor(view: any) {
    this.view = view;
  }

  async toggleCurrent(visible: boolean): Promise<void> {
    if (!this.currentLayer && visible) {
      await this.loadCurrent();
    }
    if (this.currentLayer) {
      this.currentLayer.visible = visible;
    }
  }

  async toggleFuture(visible: boolean): Promise<void> {
    if (!this.futureLayer && visible) {
      await this.loadFuture();
    }
    if (this.futureLayer) {
      this.futureLayer.visible = visible;
    }
  }

  private async loadCurrent(): Promise<void> {
    return new Promise((resolve) => {
      require(["esri/layers/GeoJSONLayer"], async (GeoJSONLayer: any) => {
        try {
          const response = await fetch('/api/hotspots/current.geojson');
          const data = await response.json();
          
          this.currentLayer = new GeoJSONLayer({
            source: data.features || [],
            title: "Current Hotspots"
          });
          
          this.view.map.add(this.currentLayer);
        } catch (error) {
          console.error('Failed to load current hotspots:', error);
        }
        resolve();
      });
    });
  }

  private async loadFuture(): Promise<void> {
    return new Promise((resolve) => {
      require(["esri/layers/GeoJSONLayer"], async (GeoJSONLayer: any) => {
        try {
          const response = await fetch('/api/hotspots/future.geojson');
          const data = await response.json();
          
          this.futureLayer = new GeoJSONLayer({
            source: data.features || [],
            title: "Future Hotspots"
          });
          
          this.view.map.add(this.futureLayer);
        } catch (error) {
          console.error('Failed to load future hotspots:', error);
        }
        resolve();
      });
    });
  }
}