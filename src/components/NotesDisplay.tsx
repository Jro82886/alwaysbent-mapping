import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Note {
  id: number;
  title: string;
}

export default function NotesDisplay() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*');

      if (error) {
        setError(error.message);
      } else {
        setNotes(data || []);
      }
    } catch (err) {
      setError('Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading notes...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Notes from Supabase</CardTitle>
      </CardHeader>
      <CardContent>
        {notes.length === 0 ? (
          <p>No notes found.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((note) => (
              <li key={note.id} className="p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-500">#{note.id}</span>
                <p className="mt-1">{note.title}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}