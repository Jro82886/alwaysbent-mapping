import React from 'react';
import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DataUnavailableIndicatorProps {
  dataType: string;
  isVisible: boolean;
  error?: string;
  onRetry?: () => void;
}

const DataUnavailableIndicator: React.FC<DataUnavailableIndicatorProps> = ({
  dataType,
  isVisible,
  error,
  onRetry
}) => {
  if (!isVisible) return null;

  return (
    <Card className="absolute top-4 right-4 bg-red-900/90 border-red-700 text-white max-w-xs">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <WifiOff className="h-4 w-4 text-red-400" />
          <span className="font-semibold text-sm">{dataType} Unavailable</span>
        </div>
        <p className="text-xs text-red-200 mb-2">
          {error || `${dataType} data source is currently unavailable. No fallback data will be shown.`}
        </p>
        {onRetry && (
          <button 
            onClick={onRetry}
            className="text-xs bg-red-700 hover:bg-red-600 px-2 py-1 rounded transition-colors"
          >
            Retry
          </button>
        )}
      </CardContent>
    </Card>
  );
};

export default DataUnavailableIndicator;