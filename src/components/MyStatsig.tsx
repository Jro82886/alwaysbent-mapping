import React from "react";
import { StatsigProvider, useClientAsyncInit } from '@statsig/react-bindings';

export default function MyStatsig({ children }: { children: React.ReactNode }) {
  const { client } = useClientAsyncInit(
    "client-ekIGc8t18fQJqXUFMYCm2AXmO4tOV8kmUttEwg4pwIp",
    { userID: 'a-user' }
  );

  return (
    <StatsigProvider client={client} loadingComponent={<div>Loading...</div>}>
      {children}
    </StatsigProvider>
  );
}