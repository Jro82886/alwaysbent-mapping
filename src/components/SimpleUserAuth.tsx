import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { User, Ship } from "lucide-react";

interface SimpleUserAuthProps {
  onLogin: (user: any) => void;
}

export default function SimpleUserAuth({ onLogin }: SimpleUserAuthProps) {
  const [name, setName] = useState("");
  const [boatName, setBoatName] = useState("");
  const [homePort, setHomePort] = useState("");

  const handleLogin = () => {
    if (name) {
      const user = {
        id: Date.now().toString(),
        name,
        boatName: boatName || "Unknown Vessel",
        homePort: homePort || "Unknown Port",
        authenticated: true,
      };
      
      // Save to localStorage for persistence
      localStorage.setItem("fishingProfile", JSON.stringify({
        homePort: getPortCoordinates(homePort),
        preferences: {
          defaultLayers: ["sst", "chl", "bathyRelief"],
          units: "metric"
        }
      }));
      
      onLogin(user);
    }
  };

  const getPortCoordinates = (port: string) => {
    const ports: Record<string, { lat: number; lng: number; zoom: number }> = {
      "montauk": { lat: 41.0482, lng: -71.9581, zoom: 8 },
      "cape may": { lat: 38.9351, lng: -74.8560, zoom: 8 },
      "ocean city": { lat: 38.3365, lng: -75.0849, zoom: 8 },
      "hatteras": { lat: 35.2269, lng: -75.7069, zoom: 8 },
      "key west": { lat: 24.5551, lng: -81.7800, zoom: 8 },
      "san diego": { lat: 32.7157, lng: -117.1611, zoom: 8 },
      "seattle": { lat: 47.6062, lng: -122.3321, zoom: 8 },
    };
    
    const portKey = port.toLowerCase();
    return ports[portKey] || { lat: 39.5, lng: -73.5, zoom: 7 };
  };

  const handleGuestLogin = () => {
    const guestUser = {
      id: "guest",
      name: "Guest Captain",
      boatName: "Demo Vessel",
      homePort: "Mid-Atlantic",
      authenticated: true,
    };
    onLogin(guestUser);
  };

  return (
    <Card className="w-96 shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-blue-900 flex items-center justify-center gap-2">
          <Ship className="h-6 w-6" />
          🎣 Always Bent Fishing Intelligence
        </CardTitle>

        <p className="text-gray-600">Access professional oceanographic data</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div>
            <Label className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Captain Name
            </Label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label className="flex items-center gap-2">
              <Ship className="h-4 w-4" />
              Vessel Name
            </Label>
            <Input
              type="text"
              value={boatName}
              onChange={(e) => setBoatName(e.target.value)}
              placeholder="Enter vessel name (optional)"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label>Home Port</Label>
            <Input
              type="text"
              value={homePort}
              onChange={(e) => setHomePort(e.target.value)}
              placeholder="e.g., Montauk, Cape May, Hatteras"
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              This will set your default map center
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-4">
          <Button
            onClick={handleLogin}
            disabled={!name}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Access Fishing Data
          </Button>
          
          <Button
            onClick={handleGuestLogin}
            variant="outline"
            className="w-full"
          >
            Continue as Guest
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center pt-2">
          Access live SST, Chlorophyll, and Bathymetry data
        </div>
      </CardContent>
    </Card>
  );
}

export { SimpleUserAuth };