"use client";
import { useEffect, useState } from "react";

interface TileStatus {
  layer: string;
  url: string;
  status: 'loading' | 'success' | 'error';
  timestamp: string;
}

export default function TileLoadingVerifier() {
  const [tileStatuses, setTileStatuses] = useState<TileStatus[]>([]);

  useEffect(() => {
    // Test SST tile loading
    const testSSTTile = () => {
      const sstUrl = "https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=jplMURSST41:analysed_sst&CRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX=-8238000,4969000,-8229000,4978000";
      
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      const status: TileStatus = {
        layer: 'SST',
        url: sstUrl,
        status: 'loading',
        timestamp: new Date().toISOString()
      };
      
      setTileStatuses(prev => [...prev, status]);
      
      img.onload = () => {
        console.log("✅ SST tile loaded successfully");
        setTileStatuses(prev => prev.map(s => 
          s.layer === 'SST' && s.status === 'loading' 
            ? { ...s, status: 'success' as const }
            : s
        ));
      };
      
      img.onerror = (e) => {
        console.error("❌ SST tile failed to load:", e);
        setTileStatuses(prev => prev.map(s => 
          s.layer === 'SST' && s.status === 'loading' 
            ? { ...s, status: 'error' as const }
            : s
        ));
      };
      
      img.src = sstUrl;
    };

    // Test Chlorophyll tile loading
    const testChlTile = () => {
      const chlUrl = "https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=erdVH3chla1day:chla&CRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX=-8238000,4969000,-8229000,4978000";
      
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      const status: TileStatus = {
        layer: 'Chlorophyll',
        url: chlUrl,
        status: 'loading',
        timestamp: new Date().toISOString()
      };
      
      setTileStatuses(prev => [...prev, status]);
      
      img.onload = () => {
        console.log("✅ Chlorophyll tile loaded successfully");
        setTileStatuses(prev => prev.map(s => 
          s.layer === 'Chlorophyll' && s.status === 'loading' 
            ? { ...s, status: 'success' as const }
            : s
        ));
      };
      
      img.onerror = (e) => {
        console.error("❌ Chlorophyll tile failed to load:", e);
        setTileStatuses(prev => prev.map(s => 
          s.layer === 'Chlorophyll' && s.status === 'loading' 
            ? { ...s, status: 'error' as const }
            : s
        ));
      };
      
      img.src = chlUrl;
    };

    // Run tests
    testSSTTile();
    testChlTile();
  }, []);

  return (
    <div className="fixed top-4 left-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg max-w-md z-[1000]">
      <h3 className="font-semibold text-sm mb-2">🔍 Tile Loading Status</h3>
      <div className="space-y-2">
        {tileStatuses.map((status, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className={`w-2 h-2 rounded-full ${
              status.status === 'loading' ? 'bg-yellow-500 animate-pulse' :
              status.status === 'success' ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className="font-medium">{status.layer}</span>
            <span className={`${
              status.status === 'success' ? 'text-green-600' :
              status.status === 'error' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {status.status}
            </span>
          </div>
        ))}
      </div>
      {tileStatuses.length === 0 && (
        <div className="text-xs text-gray-500">Testing tile endpoints...</div>
      )}
    </div>
  );
}