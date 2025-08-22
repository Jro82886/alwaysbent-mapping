import React, { createContext, useContext, useEffect, useState } from 'react';
import { callFn } from "@/lib/callFn";
import { uiError } from '@/lib/uiError';

interface BoundaryContextType {
  boundaries: any;
  loading: boolean;
  error: string | null;
  getBoundariesForPoint: (lat: number, lng: number) => string[];
  isPointInBoundary: (lat: number, lng: number, boundaryType: string) => boolean;
}

const BoundaryContext = createContext<BoundaryContextType | null>(null);

export const BoundaryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [boundaries, setBoundaries] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBoundaryData();
  }, []);

  const loadBoundaryData = async () => {
    try {
      setLoading(true);
      
      // Load boundary data from hotspots-api
      const data = await callFn('hotspots-api', {
        action: 'getBoundaries'
      }).catch(e => (uiError.set(e.message), null));

      if (error) throw error;
      
      setBoundaries(data);
      
      // Make boundaries globally available
      (window as any).globalBoundaryData = data;
      
      console.log('Boundary system initialized:', data);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load boundaries');
      console.error('Boundary loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBoundariesForPoint = (lat: number, lng: number): string[] => {
    if (!boundaries) return [];
    
    const containingBoundaries: string[] = [];
    
    Object.entries(boundaries).forEach(([type, boundaryList]) => {
      (boundaryList as any[]).forEach(boundary => {
        if (isPointInPolygon([lng, lat], boundary.geometry.rings[0])) {
          containingBoundaries.push(type);
        }
      });
    });
    
    return containingBoundaries;
  };

  const isPointInBoundary = (lat: number, lng: number, boundaryType: string): boolean => {
    if (!boundaries || !boundaries[boundaryType]) return false;
    
    return boundaries[boundaryType].some((boundary: any) => 
      isPointInPolygon([lng, lat], boundary.geometry.rings[0])
    );
  };

  const contextValue: BoundaryContextType = {
    boundaries,
    loading,
    error,
    getBoundariesForPoint,
    isPointInBoundary
  };

  return (
    <BoundaryContext.Provider value={contextValue}>
      {children}
    </BoundaryContext.Provider>
  );
};

export const useBoundarySystem = () => {
  const context = useContext(BoundaryContext);
  if (!context) {
    throw new Error('useBoundarySystem must be used within BoundaryProvider');
  }
  return context;
};

// Utility function for point-in-polygon check
function isPointInPolygon(point: number[], polygon: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    if (((polygon[i][1] > point[1]) !== (polygon[j][1] > point[1])) &&
        (point[0] < (polygon[j][0] - polygon[i][0]) * (point[1] - polygon[i][1]) / (polygon[j][1] - polygon[i][1]) + polygon[i][0])) {
      inside = !inside;
    }
  }
  return inside;
}

export default BoundaryProvider;