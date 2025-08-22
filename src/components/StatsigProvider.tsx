import React from "react";
import { StatsigProvider as StatsigSDKProvider, useClientAsyncInit } from '@statsig/react-bindings';
import { useAuth } from "@/contexts/AuthContext";

interface StatsigProviderProps {
  children: React.ReactNode;
}

function StatsigProviderInner({ children }: StatsigProviderProps) {
  const { user } = useAuth();
  
  // Use actual user ID from auth context, fallback to anonymous
  const userID = user?.id || "a-user";
  
  const statsigUser = {
    userID,
    email: user?.email,
    // Add other user properties as needed
    // customIDs: { internalID: 'internal-123' },
    // custom: { plan: 'premium' }
  };

  const { client } = useClientAsyncInit(
    "client-ekIGc8t18fQJqXUFMYCm2AXmO4tOV8kmUttEwg4pwIp",
    statsigUser
  );

  return (
    <StatsigSDKProvider client={client} loadingComponent={<div>Loading...</div>}>
      {children}
    </StatsigSDKProvider>
  );
}

export default function StatsigProvider({ children }: StatsigProviderProps) {
  return (
    <StatsigProviderInner>
      {children}
    </StatsigProviderInner>
  );
}