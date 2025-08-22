import { useEffect, useState } from "react";
import { uiError } from "@/lib/uiError";

export default function ErrorBar() {
  const [message, setMessage] = useState<string | null>(null);
  
  useEffect(() => {
    return uiError.on(setMessage);
  }, []);
  
  if (!message) return null;
  
  return (
    <div style={{
      position: "fixed",
      left: 16,
      right: 16,
      bottom: 16,
      zIndex: 9999,
      padding: "10px 14px",
      background: "#ffefef",
      border: "1px solid #d33",
      borderRadius: 8,
      fontSize: 14,
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
    }}>
      {message}
      <button 
        onClick={() => uiError.set(null)} 
        style={{ 
          float: "right", 
          border: "none", 
          background: "transparent", 
          cursor: "pointer",
          fontSize: 16,
          marginLeft: 10
        }}
      >
        ✕
      </button>
    </div>
  );
}