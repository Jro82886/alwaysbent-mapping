import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FileText, MapPin, Fish, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ReportButtonProps {
  currentLocation?: { lat: number; lng: number };
  currentUser?: { id: string; name: string };
}

const ReportButton: React.FC<ReportButtonProps> = ({ currentLocation, currentUser }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    species: '',
    catchCount: 0,
    size: '',
    method: '',
    bait: '',
    rating: 5,
    notes: '',
    conditions: ''
  });

  const submitReport = async () => {
    if (!currentLocation || !currentUser) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('quick-report', {
        body: {
          userId: currentUser.id,
          userName: currentUser.name,
          location: currentLocation,
          ...formData,
          timestamp: new Date().toISOString()
        }
      });

      if (error) throw error;
      
      setOpen(false);
      setFormData({
        species: '', catchCount: 0, size: '', method: '', bait: '',
        rating: 5, notes: '', conditions: ''
      });
    } catch (error) {
      console.error('Report submission failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <FileText className="w-4 h-4 mr-2" />
          Report
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Fish className="w-5 h-5" />
            Fishing Report
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {currentLocation && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              {currentLocation?.lat?.toFixed(4) || 'N/A'}, {currentLocation?.lng?.toFixed(4) || 'N/A'}
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Species"
              value={formData.species}
              onChange={(e) => setFormData({...formData, species: e.target.value})}
            />
            <Input
              type="number"
              placeholder="Count"
              value={formData.catchCount}
              onChange={(e) => setFormData({...formData, catchCount: parseInt(e.target.value) || 0})}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Size (e.g., 24in)"
              value={formData.size}
              onChange={(e) => setFormData({...formData, size: e.target.value})}
            />
            <Select value={formData.method} onValueChange={(value) => setFormData({...formData, method: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="trolling">Trolling</SelectItem>
                <SelectItem value="jigging">Jigging</SelectItem>
                <SelectItem value="bottom">Bottom Fishing</SelectItem>
                <SelectItem value="casting">Casting</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Input
            placeholder="Bait/Lure"
            value={formData.bait}
            onChange={(e) => setFormData({...formData, bait: e.target.value})}
          />
          
          <div className="flex items-center gap-2">
            <span className="text-sm">Rating:</span>
            {[1,2,3,4,5].map(star => (
              <Star
                key={star}
                className={`w-4 h-4 cursor-pointer ${star <= formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                onClick={() => setFormData({...formData, rating: star})}
              />
            ))}
          </div>
          
          <Textarea
            placeholder="Notes about conditions, techniques, etc..."
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            rows={3}
          />
          
          <Button 
            onClick={submitReport} 
            disabled={loading || !currentLocation}
            className="w-full"
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export { ReportButton };
export default ReportButton;