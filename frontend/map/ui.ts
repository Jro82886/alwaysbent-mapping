import { WMSManager, WMS_SOURCES } from './wms';
import { VesselManager } from './vessels';
import { HotspotManager } from './hotspots';
import { appState } from './state';

export class UIManager {
  private wmsManager: WMSManager;
  private vesselManager: VesselManager;
  private hotspotManager: HotspotManager;

  constructor(wmsManager: WMSManager, vesselManager: VesselManager, hotspotManager: HotspotManager) {
    this.wmsManager = wmsManager;
    this.vesselManager = vesselManager;
    this.hotspotManager = hotspotManager;
    this.createUI();
  }

  private createUI(): void {
    const controlsDiv = document.createElement('div');
    controlsDiv.id = 'map-controls';
    controlsDiv.innerHTML = `
      <div class="control-panel">
        <h3>ABFI Controls</h3>
        
        <div class="layer-section">
          <h4>Environmental Layers</h4>
          <div class="layer-toggles">
            <label><input type="radio" name="layer" value="sst_masked" checked> SST (Masked)</label>
            <label><input type="radio" name="layer" value="sst_unmasked"> SST (Unmasked)</label>
            <label><input type="radio" name="layer" value="chl_masked"> Chlorophyll (Masked)</label>
            <label><input type="radio" name="layer" value="chl_unmasked"> Chlorophyll (Unmasked)</label>
          </div>
          
          <div class="opacity-control">
            <label>Opacity: <span id="opacity-value">75%</span></label>
            <input type="range" id="opacity-slider" min="0" max="100" value="75">
          </div>
          
          <div class="highlight-control">
            <label><input type="checkbox" id="highlight-edges"> Highlight Sharpest Edge</label>
          </div>
        </div>

        <div class="time-section">
          <h4>Time Controls</h4>
          <div class="playback-controls">
            <button id="play-btn">Play</button>
            <button id="pause-btn">Pause</button>
          </div>
          <div class="time-scrubber">
            <input type="range" id="time-slider" min="0" max="9" value="0">
            <div id="time-display">Frame 1 of 10</div>
          </div>
        </div>

        <div class="vessel-section">
          <h4>Vessels</h4>
          <label><input type="checkbox" id="rec-vessels"> Recreational (AIS)</label>
          <label><input type="checkbox" id="comm-vessels"> Commercial (GFW)</label>
        </div>

        <div class="hotspot-section">
          <h4>Hotspots</h4>
          <label><input type="checkbox" id="current-hotspots"> Current</label>
          <label><input type="checkbox" id="future-hotspots"> Future</label>
        </div>

        <div class="reports-section">
          <h4>Reports</h4>
          <button id="add-report-btn">Add Report</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(controlsDiv);
    this.bindEvents();
  }

  private bindEvents(): void {
    const layerRadios = document.querySelectorAll('input[name="layer"]') as NodeListOf<HTMLInputElement>;
    const opacitySlider = document.getElementById('opacity-slider') as HTMLInputElement;
    const opacityValue = document.getElementById('opacity-value') as HTMLSpanElement;
    const playBtn = document.getElementById('play-btn') as HTMLButtonElement;
    const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
    const timeSlider = document.getElementById('time-slider') as HTMLInputElement;
    const timeDisplay = document.getElementById('time-display') as HTMLDivElement;
    const recVessels = document.getElementById('rec-vessels') as HTMLInputElement;
    const commVessels = document.getElementById('comm-vessels') as HTMLInputElement;
    const currentHotspots = document.getElementById('current-hotspots') as HTMLInputElement;
    const futureHotspots = document.getElementById('future-hotspots') as HTMLInputElement;
    const highlightEdges = document.getElementById('highlight-edges') as HTMLInputElement;

    // Layer selection
    layerRadios.forEach(radio => {
      radio.addEventListener('change', async () => {
        if (radio.checked) {
          await this.wmsManager.showLayer(radio.value);
          appState.updateState({ activeLayerId: radio.value });
          this.updateTimeControls(radio.value);
        }
      });
    });

    // Opacity control
    opacitySlider.addEventListener('input', () => {
      const opacity = parseFloat(opacitySlider.value) / 100;
      const activeLayer = document.querySelector('input[name="layer"]:checked') as HTMLInputElement;
      if (activeLayer) {
        this.wmsManager.setOpacity(activeLayer.value, opacity);
        opacityValue.textContent = `${opacitySlider.value}%`;
        appState.updateState({ opacity });
      }
    });

    // Playback controls
    playBtn.addEventListener('click', () => {
      const activeLayer = document.querySelector('input[name="layer"]:checked') as HTMLInputElement;
      if (activeLayer) {
        this.wmsManager.startPlayback(activeLayer.value);
        playBtn.disabled = true;
        pauseBtn.disabled = false;
      }
    });

    pauseBtn.addEventListener('click', () => {
      this.wmsManager.stopPlayback();
      playBtn.disabled = false;
      pauseBtn.disabled = true;
    });

    // Time scrubber
    timeSlider.addEventListener('input', () => {
      const idx = parseInt(timeSlider.value);
      const activeLayer = document.querySelector('input[name="layer"]:checked') as HTMLInputElement;
      if (activeLayer) {
        this.wmsManager.setTimeIndex(activeLayer.value, idx);
        appState.updateState({ timeIdx: idx });
        this.updateTimeDisplay(idx, parseInt(timeSlider.max) + 1);
      }
    });

    // Vessel toggles
    recVessels.addEventListener('change', () => {
      this.vesselManager.toggleRecreational(recVessels.checked);
    });

    commVessels.addEventListener('change', () => {
      this.vesselManager.toggleCommercial(commVessels.checked);
    });

    // Hotspot toggles
    currentHotspots.addEventListener('change', () => {
      this.hotspotManager.toggleCurrent(currentHotspots.checked);
    });

    futureHotspots.addEventListener('change', () => {
      this.hotspotManager.toggleFuture(futureHotspots.checked);
    });

    // Edge highlighting (placeholder for future feature)
    highlightEdges.addEventListener('change', () => {
      console.log('Edge highlighting:', highlightEdges.checked);
    });
  }

  private async updateTimeControls(layerId: string): Promise<void> {
    const times = this.wmsManager.getTimes(layerId);
    const timeSlider = document.getElementById('time-slider') as HTMLInputElement;
    
    if (times.length > 0) {
      timeSlider.max = (times.length - 1).toString();
      timeSlider.value = '0';
      this.updateTimeDisplay(0, times.length);
    }
  }

  private updateTimeDisplay(current: number, total: number): void {
    const timeDisplay = document.getElementById('time-display') as HTMLDivElement;
    timeDisplay.textContent = `Frame ${current + 1} of ${total}`;
  }
}