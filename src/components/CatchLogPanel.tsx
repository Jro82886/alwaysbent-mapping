import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface CatchEntry {
  id?: string;
  species: string;
  weight: number;
  length: number;
  location: { lat: number; lon: number };
  timestamp: string;
  notes?: string;
}

interface CatchLogPanelProps {
  userLocation: { lat: number; lon: number } | null;
  onClose: () => void;
}

export const CatchLogPanel: React.FC<CatchLogPanelProps> = ({ userLocation, onClose }) => {
  const [catches, setCatches] = useState<CatchEntry[]>([]);
  const [newCatch, setNewCatch] = useState<Partial<CatchEntry>>({
    species: '',
    weight: 0,
    length: 0,
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCatches();
  }, []);

  const loadCatches = async () => {
    try {
      const { data, error } = await supabase
        .from('catch_log')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(10);
      
      if (error) throw error;
      setCatches(data || []);
    } catch (error) {
      console.error('Failed to load catches:', error);
    }
  };

  const saveCatch = async () => {
    if (!newCatch.species || !userLocation) return;

    setLoading(true);
    try {
      const catchEntry = {
        ...newCatch,
        location: userLocation,
        timestamp: new Date().toISOString()
      };

      const { error } = await supabase
        .from('catch_log')
        .insert([catchEntry]);

      if (error) throw error;

      setNewCatch({ species: '', weight: 0, length: 0, notes: '' });
      loadCatches();
    } catch (error) {
      console.error('Failed to save catch:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg w-80 max-h-96 overflow-y-auto z-[1000]">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-lg">Catch Log</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">×</button>
      </div>

      {/* New Catch Form */}
      <div className="space-y-2 mb-4 p-3 bg-gray-50 rounded">
        <input
          type="text"
          placeholder="Species"
          value={newCatch.species || ''}
          onChange={(e) => setNewCatch({ ...newCatch, species: e.target.value })}
          className="w-full px-2 py-1 border rounded text-sm"
        />
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Weight (lbs)"
            value={newCatch.weight || ''}
            onChange={(e) => setNewCatch({ ...newCatch, weight: parseFloat(e.target.value) || 0 })}
            className="flex-1 px-2 py-1 border rounded text-sm"
          />
          <input
            type="number"
            placeholder="Length (in)"
            value={newCatch.length || ''}
            onChange={(e) => setNewCatch({ ...newCatch, length: parseFloat(e.target.value) || 0 })}
            className="flex-1 px-2 py-1 border rounded text-sm"
          />
        </div>
        <textarea
          placeholder="Notes"
          value={newCatch.notes || ''}
          onChange={(e) => setNewCatch({ ...newCatch, notes: e.target.value })}
          className="w-full px-2 py-1 border rounded text-sm h-16 resize-none"
        />
        <button
          onClick={saveCatch}
          disabled={!newCatch.species || !userLocation || loading}
          className="w-full px-3 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:bg-gray-300"
        >
          {loading ? 'Saving...' : 'Log Catch'}
        </button>
      </div>

      {/* Recent Catches */}
      <div className="space-y-2">
        <h4 className="font-medium text-sm">Recent Catches</h4>
        {catches.map((catch_, i) => (
          <div key={i} className="p-2 bg-gray-50 rounded text-xs">
            <div className="font-medium">{catch_.species}</div>
            <div className="text-gray-600">
              {catch_.weight}lbs, {catch_.length}" • {new Date(catch_.timestamp).toLocaleDateString()}
            </div>
            {catch_.notes && <div className="text-gray-500 mt-1">{catch_.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};