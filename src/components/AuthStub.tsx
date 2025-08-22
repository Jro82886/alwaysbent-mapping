import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, LogIn, LogOut } from 'lucide-react';

interface AuthStubProps {
  onAuthChange: (user: any) => void;
}

export const AuthStub: React.FC<AuthStubProps> = ({ onAuthChange }) => {
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState('');

  const handleLogin = () => {
    if (username.trim()) {
      const newUser = {
        id: Date.now(),
        name: username.trim(),
        email: `${username.trim().toLowerCase()}@example.com`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
      };
      setUser(newUser);
      onAuthChange(newUser);
      setUsername('');
    }
  };

  const handleLogout = () => {
    setUser(null);
    onAuthChange(null);
  };

  if (user) {
    return (
      <Card className="w-64 bg-black/80 text-white border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4" />
            Welcome, {user.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="w-full flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-64 bg-black/80 text-white border-gray-700">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <LogIn className="w-4 h-4" />
          Quick Sign In
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Input
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
          className="bg-gray-800 border-gray-600"
        />
        <Button
          onClick={handleLogin}
          disabled={!username.trim()}
          className="w-full"
          size="sm"
        >
          Sign In
        </Button>
      </CardContent>
    </Card>
  );
};