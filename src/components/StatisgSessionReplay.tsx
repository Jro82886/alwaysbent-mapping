import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStatsigClient } from '@statsig/react-bindings';
import { Play, Pause, RotateCcw, Monitor, Calendar, User, AlertTriangle } from 'lucide-react';

interface SessionReplay {
  id: string;
  userId: string;
  duration: number;
  timestamp: Date;
  events: number;
  errors: number;
  status: 'completed' | 'active' | 'error';
  url: string;
}

const StatisgSessionReplay: React.FC = () => {
  const [sessions, setSessions] = useState<SessionReplay[]>([]);
  const [selectedSession, setSelectedSession] = useState<SessionReplay | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { client } = useStatsigClient();

  useEffect(() => {
    // Mock session replay data - replace with actual Statsig Session Replay API calls
    setSessions([
      {
        id: 'session_001',
        userId: 'user_12345',
        duration: 245,
        timestamp: new Date(Date.now() - 3600000),
        events: 47,
        errors: 2,
        status: 'completed',
        url: '/map'
      },
      {
        id: 'session_002',
        userId: 'user_67890',
        duration: 180,
        timestamp: new Date(Date.now() - 7200000),
        events: 32,
        errors: 0,
        status: 'completed',
        url: '/dashboard'
      },
      {
        id: 'session_003',
        userId: 'user_54321',
        duration: 420,
        timestamp: new Date(Date.now() - 10800000),
        events: 89,
        errors: 5,
        status: 'error',
        url: '/hotspots'
      },
      {
        id: 'session_004',
        userId: 'user_98765',
        duration: 0,
        timestamp: new Date(),
        events: 12,
        errors: 0,
        status: 'active',
        url: '/vessels'
      }
    ]);
  }, [client]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="secondary">Completed</Badge>;
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Monitor className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Session Replay</h2>
      </div>

      <Tabs defaultValue="sessions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="player">Player</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
              <CardDescription>View and analyze user session recordings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <div className="font-medium flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {session.userId}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {session.timestamp.toLocaleString()}
                        </div>
                      </div>
                      <div className="flex flex-col text-sm">
                        <span>Duration: {formatDuration(session.duration)}</span>
                        <span>Events: {session.events}</span>
                      </div>
                      {session.errors > 0 && (
                        <div className="flex items-center gap-1 text-red-500">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-sm">{session.errors} errors</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(session.status)}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSession(session)}
                        disabled={session.status === 'active'}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="player" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Session Player</CardTitle>
              <CardDescription>
                {selectedSession ? `Playing session: ${selectedSession.id}` : 'Select a session to replay'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedSession ? (
                <div className="space-y-4">
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Monitor className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-muted-foreground">Session replay player would appear here</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Integration with @statsig/session-replay required
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPlaying(!isPlaying)}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" size="sm">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium">User ID:</span>
                      <p className="text-muted-foreground">{selectedSession.userId}</p>
                    </div>
                    <div>
                      <span className="font-medium">Duration:</span>
                      <p className="text-muted-foreground">{formatDuration(selectedSession.duration)}</p>
                    </div>
                    <div>
                      <span className="font-medium">Events:</span>
                      <p className="text-muted-foreground">{selectedSession.events}</p>
                    </div>
                    <div>
                      <span className="font-medium">Errors:</span>
                      <p className="text-muted-foreground">{selectedSession.errors}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Monitor className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">No session selected</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights">
          <Card>
            <CardHeader>
              <CardTitle>Session Insights</CardTitle>
              <CardDescription>Analytics and patterns from session replays</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{sessions.length}</div>
                  <div className="text-sm text-muted-foreground">Total Sessions</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">
                    {Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / sessions.length)}s
                  </div>
                  <div className="text-sm text-muted-foreground">Avg Duration</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-500">
                    {sessions.reduce((acc, s) => acc + s.errors, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Errors</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StatisgSessionReplay;