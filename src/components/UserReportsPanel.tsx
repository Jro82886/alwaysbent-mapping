import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Edit, Plus } from 'lucide-react';

interface UserReport {
  id: string;
  user_id: string;
  title: string;
  species?: string;
  lat?: number;
  lon?: number;
  data?: any;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const UserReportsPanel: React.FC = () => {
  const [reports, setReports] = useState<UserReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    species: '',
    lat: '',
    lon: '',
    notes: '',
    lure: '',
    temp: ''
  });

  useEffect(() => {
    loadReports();
    getUser();
  }, []);

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const loadReports = async () => {
    setLoading(true);
    const { data: reports } = await supabase
      .from('user_reports')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (reports) setReports(reports);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const reportData = {
      user_id: user.id,
      title: formData.title,
      species: formData.species || null,
      lat: formData.lat ? parseFloat(formData.lat) : null,
      lon: formData.lon ? parseFloat(formData.lon) : null,
      notes: formData.notes || null,
      data: {
        lure: formData.lure,
        temp: formData.temp ? parseFloat(formData.temp) : null
      }
    };

    if (editingId) {
      await supabase.from('user_reports')
        .update(reportData)
        .eq('id', editingId);
    } else {
      await supabase.from('user_reports').insert([reportData]);
    }

    setFormData({ title: '', species: '', lat: '', lon: '', notes: '', lure: '', temp: '' });
    setShowForm(false);
    setEditingId(null);
    loadReports();
  };

  const handleEdit = (report: UserReport) => {
    setFormData({
      title: report.title,
      species: report.species || '',
      lat: report.lat?.toString() || '',
      lon: report.lon?.toString() || '',
      notes: report.notes || '',
      lure: report.data?.lure || '',
      temp: report.data?.temp?.toString() || ''
    });
    setEditingId(report.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('user_reports').delete().eq('id', id);
    loadReports();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Fishing Reports</h3>
        {user && (
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="w-4 h-4 mr-1" />
            New Report
          </Button>
        )}
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Report' : 'New Report'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                placeholder="Report title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Species (e.g., YFT)"
                  value={formData.species}
                  onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                />
                <Input
                  placeholder="Lure/Bait"
                  value={formData.lure}
                  onChange={(e) => setFormData({ ...formData, lure: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Latitude"
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                />
                <Input
                  placeholder="Longitude"
                  type="number"
                  step="any"
                  value={formData.lon}
                  onChange={(e) => setFormData({ ...formData, lon: e.target.value })}
                />
                <Input
                  placeholder="Water Temp °F"
                  type="number"
                  step="any"
                  value={formData.temp}
                  onChange={(e) => setFormData({ ...formData, temp: e.target.value })}
                />
              </div>
              <Textarea
                placeholder="Notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
              <div className="flex gap-2">
                <Button type="submit">
                  {editingId ? 'Update' : 'Create'} Report
                </Button>
                <Button type="button" variant="outline" onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({ title: '', species: '', lat: '', lon: '', notes: '', lure: '', temp: '' });
                }}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-4">Loading reports...</div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardContent className="pt-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium">{report.title}</h4>
                  {user?.id === report.user_id && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(report)}>
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(report.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
                
                {report.species && (
                  <Badge variant="secondary" className="mb-2">{report.species}</Badge>
                )}
                
                {(report.lat && report.lon) && (
                  <p className="text-sm text-gray-600">
                    📍 {report.lat.toFixed(4)}, {report.lon.toFixed(4)}
                  </p>
                )}
                
                {report.data?.lure && (
                  <p className="text-sm">🎣 {report.data.lure}</p>
                )}
                
                {report.data?.temp && (
                  <p className="text-sm">🌡️ {report.data.temp}°F</p>
                )}
                
                {report.notes && (
                  <p className="text-sm mt-2">{report.notes}</p>
                )}
                
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(report.created_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
          
          {reports.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No fishing reports yet. {user ? 'Create your first report!' : 'Sign in to create reports.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};