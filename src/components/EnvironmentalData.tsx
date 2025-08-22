import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Thermometer, Wind, Waves } from 'lucide-react';

export const EnvironmentalData: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Environmental Conditions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
            <Thermometer className="h-6 w-6 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Temperature</p>
              <p className="text-lg font-bold text-blue-600">72°F</p>
              <p className="text-xs text-gray-500">Surface water</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <Wind className="h-6 w-6 text-green-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Wind</p>
              <p className="text-lg font-bold text-green-600">8 mph</p>
              <p className="text-xs text-gray-500">SW direction</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
            <Waves className="h-6 w-6 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Wave Height</p>
              <p className="text-lg font-bold text-purple-600">2-3 ft</p>
              <p className="text-xs text-gray-500">Moderate seas</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};