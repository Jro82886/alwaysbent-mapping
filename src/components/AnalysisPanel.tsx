import { useState, useRef } from "react";
import callFn from "@/lib/callFn";
import { bboxFromLeaflet } from "@/lib/bbox";
import { validateBbox } from "@/lib/bboxValidation";

interface HotspotReport {
  ok: boolean;
  today?: {
    date: string;
    score: number;
    headline: string;
    conditions_note: string;
    metrics: any;
    calls_to_action: string[];
  };
  forecast?: Array<{
    date: string;
    score: number;
    headline: string;
    conditions_note: string;
  }>;
  overlays?: {
    fronts?: GeoJSON.FeatureCollection;
    targetZones?: GeoJSON.FeatureCollection;
  };
}

interface AnalysisPanelProps {
  map: L.Map;
  onOverlaysUpdate?: (overlays: any) => void;
}

export default function AnalysisPanel({ map, onOverlaysUpdate }: AnalysisPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<HotspotReport | null>(null);
  const [currentBbox, setCurrentBbox] = useState<number[] | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  async function onUpdateAnalysis() {
    if (!map) return;
    setError(null);
    setLoading(true);
    btnRef.current?.setAttribute("disabled", "true");

    const bbox = bboxFromLeaflet(map);
    
    const bboxError = validateBbox(bbox);
    if (bboxError) {
      setError(`Invalid bbox: ${bboxError}`);
      setLoading(false);
      btnRef.current?.removeAttribute("disabled");
      return;
    }
    
    setCurrentBbox(bbox);
    const date = new Date().toISOString().slice(0,10);
    const payload = { 
      bbox, 
      date, 
      includeHotspotsToday: true,
      forecastHorizonDays: [2, 3, 4, 5]
    };
    
    console.log("UI → fishing-intelligence payload:", payload);

    try {
      const data = await callFn("fishing-intelligence", payload);
      console.log("fishing-intelligence response:", data);
      
      if (!(data as any)?.ok) {
        throw new Error((data as any)?.error || "Analysis returned ok:false");
      }
      setReport(data as HotspotReport);
      
      // Pass overlays to parent component for map rendering
      if (onOverlaysUpdate && (data as HotspotReport).overlays) {
        onOverlaysUpdate((data as HotspotReport).overlays);
      }
    } catch (e:any) {
      console.error("Update Analysis error:", e);
      setError(e.message || "Update analysis failed");
    } finally {
      setLoading(false);
      btnRef.current?.removeAttribute("disabled");
    }
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-lg max-w-md max-h-96 overflow-y-auto">
      <button 
        ref={btnRef} 
        onClick={onUpdateAnalysis}
        className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 mb-3"
      >
        {loading ? "Analyzing..." : "Update Analysis"}
      </button>

      {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{error}</div>}

      {report && currentBbox && (
        <>
          <div className="text-xs text-gray-600 mb-2">
            Area: [{currentBbox.map(n => n.toFixed(3)).join(', ')}]
          </div>
          
          <div className="space-y-3">
            {report.today && (
              <div className="bg-blue-50 p-3 rounded">
                <h4 className="font-bold text-lg">{report.today.headline}</h4>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-sm font-bold ${
                    report.today.score >= 70 ? 'bg-green-100 text-green-800' :
                    report.today.score >= 50 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {report.today.score}/100
                  </span>
                  <span className="text-sm text-gray-600">{report.today.date}</span>
                </div>
                <p className="text-sm text-blue-700 mb-2">{report.today.conditions_note}</p>
                
                {report.today.metrics && (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>SST Gradient: {report.today.metrics.sst_gradient?.toFixed(2) || 'N/A'}</div>
                    <div>Chl Gradient: {report.today.metrics.chl_gradient?.toFixed(3) || 'N/A'}</div>
                    <div>Front Confluence: {(report.today.metrics.front_confluence * 100)?.toFixed(0) || 'N/A'}%</div>
                    <div>Current: {report.today.metrics.current_strength?.toFixed(1) || 'N/A'} kt</div>
                  </div>
                )}
                
                {report.today.calls_to_action && (
                  <div className="mt-2">
                    <h6 className="font-semibold text-xs">Action Items:</h6>
                    <ul className="text-xs space-y-1">
                      {report.today.calls_to_action.map((action, i) => (
                        <li key={i} className="text-green-700">• {action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            
            {report.forecast && report.forecast.length > 0 && (
              <div>
                <h5 className="font-semibold mb-2">Forecast</h5>
                <div className="space-y-2">
                  {report.forecast.map((day, i) => (
                    <div key={i} className="border-l-4 border-blue-500 pl-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{day.date}</span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          day.score >= 70 ? 'bg-green-100 text-green-800' :
                          day.score >= 50 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {day.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{day.headline}</p>
                      <p className="text-xs text-gray-700">{day.conditions_note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}