declare const require: any;

export class VesselManager {
  private view: any;
  private recLayer: any = null;
  private commLayer: any = null;

  constructor(view: any) {
    this.view = view;
  }

  async toggleRecreational(visible: boolean): Promise<void> {
    if (visible && !this.recLayer) {
      await this.createRecreationalLayer();
    }
    if (this.recLayer) {
      this.recLayer.visible = visible;
    }
  }

  async toggleCommercial(visible: boolean): Promise<void> {
    if (visible && !this.commLayer) {
      await this.createCommercialLayer();
    }
    if (this.commLayer) {
      this.commLayer.visible = visible;
    }
  }

  private async createRecreationalLayer(): Promise<void> {
    return new Promise((resolve, reject) => {
      require(["esri/layers/GeoJSONLayer"], async (GeoJSONLayer: any) => {
        try {
          this.recLayer = new GeoJSONLayer({
            url: "/api/vessels/rec",
            title: "Recreational Vessels"
          });
          this.view.map.add(this.recLayer);
          resolve();
        } catch (error) {
          console.error('Failed to create recreational layer:', error);
          reject(error);
        }
      });
    });
  }

  private async createCommercialLayer(): Promise<void> {
    return new Promise((resolve, reject) => {
      require(["esri/layers/GeoJSONLayer"], async (GeoJSONLayer: any) => {
        try {
          this.commLayer = new GeoJSONLayer({
            url: "/api/vessels/commercial",
            title: "Commercial Vessels"
          });
          this.view.map.add(this.commLayer);
          resolve();
        } catch (error) {
          console.error('Failed to create commercial layer:', error);
          reject(error);
        }
      });
    });
  }
}