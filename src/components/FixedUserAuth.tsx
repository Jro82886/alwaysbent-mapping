import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { User, Ship, LogOut } from "lucide-react";

interface FixedUserAuthProps {
  onLogin: (user: any) => void;
  user?: any;
  onLogout?: () => void;
}

export default function FixedUserAuth({ onLogin, user, onLogout }: FixedUserAuthProps) {
  const [name, setName] = useState("");
  const [boatName, setBoatName] = useState("");
  const [homePort, setHomePort] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Load saved user data on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem("fishingUser");
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        onLogin(userData);
      } catch (err) {
        console.error("Failed to load saved user:", err);
        localStorage.removeItem("fishingUser");
      }
    }
  }, [onLogin]);

  const handleLogin = async () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const userData = {
        id: Date.now().toString(),
        name: name.trim(),
        boatName: boatName.trim() || "Unknown Vessel",
        homePort: homePort.trim() || "Unknown Port",
        authenticated: true,
        loginTime: new Date().toISOString(),
      };
      
      // Save to localStorage for persistence
      localStorage.setItem("fishingUser", JSON.stringify(userData));
      localStorage.setItem("fishingProfile", JSON.stringify({
        homePort: getPortCoordinates(homePort),
        preferences: {
          defaultLayers: ["sst", "chl", "bathyRelief"],
          units: "metric"
        }
      }));
      
      onLogin(userData);
      
      // Clear form
      setName("");
      setBoatName("");
      setHomePort("");
    } catch (err) {
      setError("Login failed. Please try again.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fishingUser");
    localStorage.removeItem("fishingProfile");
    if (onLogout) {
      onLogout();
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
      isGuest: true,
      loginTime: new Date().toISOString(),
    };
    
    localStorage.setItem("fishingUser", JSON.stringify(guestUser));
    onLogin(guestUser);
  };

  // If user is already logged in, show user info
  if (user) {
    return (
      <Card className="w-80 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-blue-900 flex items-center gap-2">
            <User className="h-5 w-5" />
            Welcome, {user.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-blue-50 rounded-lg space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Ship className="h-4 w-4 text-blue-600" />
              <span className="font-medium">{user.boatName}</span>
            </div>
            <div className="text-sm text-gray-600">
              Port: {user.homePort}
            </div>
            {user.isGuest && (
              <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                Guest Mode - Data not saved
              </div>
            )}
          </div>
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="w-full flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    );
  }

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
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
        
        <div className="space-y-3">
          <div>
            <Label className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Captain Name *
            </Label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mt-1"
              disabled={isLoading}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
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
              disabled={isLoading}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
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
              disabled={isLoading}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
            <p className="text-xs text-gray-500 mt-1">
              This will set your default map center
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-4">
          <Button
            onClick={handleLogin}
            disabled={!name.trim() || isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? "Signing In..." : "Access Fishing Data"}
          </Button>
          
          <Button
            onClick={handleGuestLogin}
            variant="outline"
            className="w-full"
            disabled={isLoading}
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

export { FixedUserAuth };