"use client";
import { useEffect, useState } from "react";

export function useToast() {
  const [msgs, setMsgs] = useState<{ id: number; text: string }[]>([]);
  
  function push(text: string) {
    const id = Date.now();
    setMsgs(m => [...m, { id, text }]);
    setTimeout(() => setMsgs(m => m.filter(x => x.id !== id)), 6000);
  }
  
  const Toasts = () => (
    <div style={{
      position: "fixed", 
      right: 12, 
      bottom: 12, 
      display: "grid", 
      gap: 8, 
      zIndex: 9999
    }}>
      {msgs.map(m => (
        <div key={m.id} style={{
          background: "#1f2937", 
          color: "#fff", 
          padding: "10px 12px",
          borderRadius: 8, 
          boxShadow: "0 4px 16px rgba(0,0,0,.25)", 
          maxWidth: 360,
          fontSize: "14px"
        }}>
          {m.text}
        </div>
      ))}
    </div>
  );
  
  return { push, Toasts };
}