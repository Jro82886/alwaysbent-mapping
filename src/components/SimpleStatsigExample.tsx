'use client';

import { useStatsigClient } from "@statsig/react-bindings";

export default function SimpleStatsigExample() {
  const { client } = useStatsigClient();

  return (
    <button 
      onClick={() => client.logEvent("my_custom_event")}
      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
    > 
      Click Me 
    </button>
  );
}