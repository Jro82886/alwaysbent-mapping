import React, { useState } from "react";
import { supabase } from "../lib/supabase";

interface LogCatchProps {
  lat: number;
  lng: number;
  onDone?: () => void;
}

export const LogCatch: React.FC<LogCatchProps> = ({ lat, lng, onDone }) => {
  const [species, setSpecies] = useState("");
  const [weight, setWeight] = useState<number | ''>('');
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("reports").insert({
        user_id: user?.id,
        lat,
        lng,
        species,
        weight_kg: weight || null,
        notes
      });
      setSaving(false);
      onDone?.();
      alert("Report saved successfully!");
    } catch (error) {
      console.error('Error saving report:', error);
      setSaving(false);
      alert("Error saving report. Please try again.");
    }
  };

  return (
    <div className="space-y-3 p-4 bg-slate-800 rounded-lg">
      <h3 className="text-lg font-semibold text-white">Log Catch</h3>
      <p className="text-sm text-gray-300">
        Location: {lat?.toFixed(4) || '0.0000'}, {lng?.toFixed(4) || '0.0000'}
      </p>
      
      <input
        className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
        placeholder="Species (e.g., Striped Bass)"
        value={species}
        onChange={e => setSpecies(e.target.value)}
      />
      
      <input
        className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
        placeholder="Weight (kg)"
        type="number"
        value={weight}
        onChange={e => setWeight(Number(e.target.value) || '')}
      />
      
      <textarea
        className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 h-20"
        placeholder="Notes (gear, conditions, etc.)"
        value={notes}
        onChange={e => setNotes(e.target.value)}
      />
      
      <button
        className="w-full py-2 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={saving}
        onClick={save}
      >
        {saving ? "Saving..." : "Save Report"}
      </button>
    </div>
  );
};