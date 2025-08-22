import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface User {
  id: string;
  name: string;
  email?: string;
}

interface Profile {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  home_port?: { lat: number; lng: number; name: string };
  home_center?: { lat: number; lng: number; zoom?: number };
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  signIn: (name: string) => void;
  signOut: () => void;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const signIn = async (name: string) => {
    const newUser = { id: 'guest', name };
    setUser(newUser);
    
    // Upsert profile
    const { data } = await supabase
      .from('profiles')
      .upsert({ user_id: 'guest', name }, { onConflict: 'user_id' })
      .select()
      .single();
    
    if (data) setProfile(data);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const signOut = () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('user');
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;
    
    const { data } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id)
      .select()
      .single();
    
    if (data) setProfile(data);
  };

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const userData = JSON.parse(stored);
      setUser(userData);
      
      // Load profile
      supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userData.id)
        .single()
        .then(({ data }) => {
          if (data) setProfile(data);
        });
    }
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, signIn, signOut, updateProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};