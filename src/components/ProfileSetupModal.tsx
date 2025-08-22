import React, { useState } from 'react';
import { saveProfile, Profile } from '@/lib/profile';

interface ProfileSetupModalProps {
  onComplete: (profile: Profile) => void;
}

export function ProfileSetupModal({ onComplete }: ProfileSetupModalProps) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const form = e.currentTarget as HTMLFormElement;
      const formData = new FormData(form);
      const port = (formData.get("port") as string) || "";
      const boat = (formData.get("boat") as string) || "";
      
      // Default center for common fishing areas (adjust as needed)
      const defaultCenter = {
        lat: 40.1,
        lng: -73.8,
        zoom: 8
      };
      
      const saved = await saveProfile({ 
        home_port: port, 
        boat_name: boat,
        home_center: defaultCenter
      });
      
      onComplete(saved);
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Welcome! Set up your profile</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Home Port</label>
            <input 
              name="port" 
              placeholder="e.g., Manasquan, NJ" 
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Boat Name (Optional)</label>
            <input 
              name="boat" 
              placeholder="Your boat name" 
              className="w-full p-2 border rounded"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}