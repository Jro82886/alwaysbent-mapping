import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ChevronLeft, ChevronRight, Calendar, RefreshCw } from 'lucide-react';

interface DateTimeControlsProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  timeIndex: number;
  onTimeChange: (index: number) => void;
  daysToShow: number;
  onDaysChange: (days: number) => void;
}

const DateTimeControls: React.FC<DateTimeControlsProps> = ({
  currentDate,
  onDateChange,
  timeIndex,
  onTimeChange,
  daysToShow,
  onDaysChange
}) => {
  const [alwaysToday, setAlwaysToday] = useState(true);

  // Auto-update to today's date when alwaysToday is enabled
  useEffect(() => {
    if (alwaysToday) {
      const now = new Date();
      onDateChange(now);
    }
  }, [alwaysToday, onDateChange]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const changeDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    onDateChange(newDate);
  };

  return (
    <Card className="w-80 bg-slate-800/90 border-slate-700">
      <CardContent className="p-4 space-y-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Date Controls
        </h3>
        
        {/* Always Today Toggle */}
        <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-blue-400" />
            <div className="flex flex-col">
              <span className="text-white text-sm font-medium">Live Data</span>
              <span className="text-slate-400 text-xs">Always show today's data</span>
            </div>
          </div>
          <Switch 
            checked={alwaysToday} 
            onCheckedChange={setAlwaysToday}
          />
        </div>

        {!alwaysToday && (
          <>
            {/* Date Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Date</span>
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => changeDate('prev')}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-white text-sm px-3 min-w-[100px] text-center">
                    {formatDate(currentDate)}
                  </span>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => changeDate('next')}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Days to Display */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-slate-300 text-sm">Data Range</span>
                  <span className="text-slate-400 text-xs">Days to display</span>
                </div>
                <Select value={daysToShow.toString()} onValueChange={(val) => onDaysChange(parseInt(val))}>
                  <SelectTrigger className="w-20 h-8 bg-slate-700 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 day</SelectItem>
                    <SelectItem value="3">3 days</SelectItem>
                    <SelectItem value="5">5 days</SelectItem>
                    <SelectItem value="7">7 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quick Date Buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-600">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onDateChange(new Date())}
                className="flex-1 text-xs"
              >
                Today
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  const aug3 = new Date('2024-08-03');
                  onDateChange(aug3);
                }}
                className="flex-1 text-xs"
              >
                Aug 3rd
              </Button>
            </div>
          </>
        )}

        {alwaysToday && (
          <div className="text-center py-4">
            <div className="text-green-400 text-sm font-medium">
              Showing live data for {formatDate(new Date())}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DateTimeControls;