import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Ship, Calendar, RotateCcw } from 'lucide-react';
import { useDataFetching } from '@/hooks/useDataFetching';

interface VesselFilterProps {
  onFilterChange?: (filters: any) => void;
  vesselCount?: number;
}

const VesselFilter: React.FC<VesselFilterProps> = ({ onFilterChange, vesselCount }) => {
  const [dateRange, setDateRange] = useState([0]); // Days ago
  const [vesselTypes, setVesselTypes] = useState({
    'fishing': true,
    'longliners': true,
    'trawlers': true,
    'pole_and_line': true,
    'purse_seiners': true,
    'drifting_longline': true,
    'setting_longline': true,
    'recreational': true
  });

  const { fetchVessels, loading } = useDataFetching();

  const handleVesselTypeChange = (type: string, checked: boolean) => {
    setVesselTypes(prev => ({ ...prev, [type]: checked }));
  };

  const handleApplyFilters = () => {
    const bounds = {
      north: 40,
      south: 30,
      east: -70,
      west: -80
    };
    fetchVessels(bounds);
  };

  const resetFilters = () => {
    setDateRange([0]);
    setVesselTypes({
      'fishing': true,
      'longliners': true,
      'trawlers': true,
      'pole_and_line': true,
      'purse_seiners': true,
      'drifting_longline': true,
      'setting_longline': true,
      'recreational': true
    });
  };

  const vesselTypeLabels = {
    'fishing': 'Fishing Boats',
    'longliners': 'Long Liners',
    'trawlers': 'Trawlers',
    'pole_and_line': 'Pole & Line',
    'purse_seiners': 'Purse Seiners',
    'drifting_longline': 'Drifting Long Line',
    'setting_longline': 'Setting Long Line',
    'recreational': 'Recreational'
  };

  return (
    <Card className="w-80 bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Ship className="h-5 w-5 text-blue-400" />
          Vessel Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Date Range Slider */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-blue-400" />
            <span className="text-white text-sm">Time Period</span>
          </div>
          <div className="text-xs text-slate-400 mb-2">
            {dateRange[0]} days ago
          </div>
          <Slider
            value={dateRange}
            onValueChange={setDateRange}
            max={30}
            min={0}
            step={1}
            className="w-full"
          />
        </div>

        {/* Vessel Types */}
        <div>
          <div className="text-white text-sm mb-3">Fishing Vessel Types</div>
          <div className="space-y-2">
            {Object.entries(vesselTypes).map(([type, checked]) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={type}
                  checked={checked}
                  onCheckedChange={(checked) => handleVesselTypeChange(type, checked as boolean)}
                />
                <label
                  htmlFor={type}
                  className="text-sm text-slate-300 cursor-pointer"
                >
                  {vesselTypeLabels[type as keyof typeof vesselTypeLabels]}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            onClick={handleApplyFilters}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Loading...' : 'Apply Filters'}
          </Button>
          
          <Button
            onClick={resetFilters}
            variant="outline"
            className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default VesselFilter;