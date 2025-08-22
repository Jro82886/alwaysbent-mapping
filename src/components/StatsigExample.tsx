import { useStatsigClient } from "@statsig/react-bindings";

export default function StatsigExample() {
  const { client } = useStatsigClient();

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-lg font-semibold">Statsig Event Tracking</h3>
      
      <button 
        onClick={() => client.logEvent("my_custom_event")}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Click Me
      </button>
      
      <button 
        onClick={() => client.logEvent("fishing_spot_clicked", {
          location: "example_coordinates",
          timestamp: new Date().toISOString()
        })}
        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 ml-2"
      >
        Log Fishing Event
      </button>
      
      <button 
        onClick={() => client.logEvent("feature_used", {
          feature: "hotspot_analysis",
          user_action: "button_click"
        })}
        className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 ml-2"
      >
        Log Feature Usage
      </button>
    </div>
  );
}