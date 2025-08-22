import L from 'leaflet';

interface TemporalWMSOptions extends L.WMSOptions {
  time?: string;
  elevation?: string;
}

export class TemporalWMSLayer extends L.TileLayer.WMS {
  private _time: string | undefined;
  private _elevation: string | undefined;

  constructor(baseUrl: string, options: TemporalWMSOptions) {
    super(baseUrl, options);
    this._time = options.time;
    this._elevation = options.elevation;
  }

  getParams(): any {
    const params = super.getParams();
    
    if (this._time) {
      params.TIME = this._time;
    }
    
    if (this._elevation) {
      params.ELEVATION = this._elevation;
    }
    
    return params;
  }

  setTime(time: string): this {
    this._time = time;
    this.redraw();
    return this;
  }

  setElevation(elevation: string): this {
    this._elevation = elevation;
    this.redraw();
    return this;
  }

  getTime(): string | undefined {
    return this._time;
  }

  getElevation(): string | undefined {
    return this._elevation;
  }
}

// Factory function for creating temporal WMS layers
export const temporalWMS = (baseUrl: string, options: TemporalWMSOptions): TemporalWMSLayer => {
  return new TemporalWMSLayer(baseUrl, options);
};

// Helper to format date for WMS TIME parameter
export const formatWMSTime = (date: Date): string => {
  return date.toISOString();
};

// Helper to create time range for WMS
export const formatWMSTimeRange = (startDate: Date, endDate: Date): string => {
  return `${formatWMSTime(startDate)}/${formatWMSTime(endDate)}`;
};