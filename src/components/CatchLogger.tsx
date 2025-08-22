import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Fish, MapPin, Scale } from 'lucide-react';

interface CatchEntry {
  id: string;
  species: string;
  weight: number;
  location: string;
  timestamp: Date;
}

export const CatchLogger: React.FC = () => {
  const [catches, setCatches] = useState<CatchEntry[]>([
    { id: '1', species: 'Striped Bass', weight: 8.5, location: 'Block Island', timestamp: new Date(Date.now() - 7200000) }
  ]);
  const [species, setSpecies] = useState('');
  const [weight, setWeight] = useState('');
  const [location, setLocation] = useState('');

  const logCatch = () => {
    if (!species || !weight || !location) return;
    
    const newCatch: CatchEntry = {
      id: Date.now().toString(),
      species,
      weight: parseFloat(weight),
      location,
      timestamp: new Date()
    };
    
    setCatches([newCatch, ...catches]);
    setSpecies('');
    setWeight('');
    setLocation('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Catch Logger</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={species} onValueChange={setSpecies}>
              <SelectTrigger>
                <SelectValue placeholder="Select species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Striped Bass">Striped Bass</SelectItem>
                <SelectItem value="Bluefish">Bluefish</SelectItem>
                <SelectItem value="Flounder">Flounder</SelectItem>
                <SelectItem value="Tuna">Tuna</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              type="number"
              placeholder="Weight (lbs)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
            
            <Input
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          
          <Button onClick={logCatch} className="w-full">
            Log Catch
          </Button>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {catches.map((catch_) => (
              <div key={catch_.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Fish className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">{catch_.species}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Scale className="h-3 w-3" />
                    <span>{catch_.weight} lbs</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{catch_.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};