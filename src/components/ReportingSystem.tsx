import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Camera, MapPin, Fish, Upload, X, Star } from 'lucide-react';

interface ReportingSystemProps {
  coordinates: { lat: number; lng: number };
  onClose: () => void;
}

export const ReportingSystem: React.FC<ReportingSystemProps> = ({ coordinates, onClose }) => {
  const [category, setCategory] = useState('');
  const [species, setSpecies] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [rating, setRating] = useState(0);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setPhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
  };

  const handleSubmit = () => {
    const report = {
      coordinates,
      category,
      species,
      quantity: parseInt(quantity) || 0,
      notes,
      photos: photos.length,
      rating,
      timestamp: new Date().toISOString()
    };
    
    console.log('Submitting report:', report);
    // Here you would submit to your backend
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4 bg-slate-900 border-blue-500/30 text-white">
        <div className="p-4 border-b border-blue-500/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold">Report Catch</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="mt-2 text-sm text-slate-400">
            {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Category Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-slate-800 border-slate-600">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                <SelectItem value="catch">Fish Caught</SelectItem>
                <SelectItem value="sighting">Fish Sighting</SelectItem>
                <SelectItem value="bait">Bait Activity</SelectItem>
                <SelectItem value="structure">Structure Found</SelectItem>
                <SelectItem value="conditions">Water Conditions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Species Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Species</label>
            <Input
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              placeholder="e.g., Striped Bass, Bluefish"
              className="bg-slate-800 border-slate-600"
            />
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quantity</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Number caught/seen"
              className="bg-slate-800 border-slate-600"
            />
          </div>

          {/* Rating */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Spot Rating</label>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button
                  key={star}
                  variant="ghost"
                  size="sm"
                  onClick={() => setRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'
                    }`}
                  />
                </Button>
              ))}
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Photos</label>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('photo-upload')?.click()}
                className="border-slate-600"
              >
                <Camera className="w-4 h-4 mr-2" />
                Add Photos
              </Button>
              <input
                id="photo-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {photos.length > 0 && (
                <Badge variant="outline" className="text-blue-400 border-blue-400">
                  {photos.length} photo{photos.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional details about conditions, bait used, etc."
              className="bg-slate-800 border-slate-600 min-h-[80px]"
            />
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={!category || !species}
          >
            <Fish className="w-4 h-4 mr-2" />
            Submit Report
          </Button>
        </div>
      </Card>
    </div>
  );
};