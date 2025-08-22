import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface CleanupResult {
  success: boolean;
  deleted_raw_observations: number;
  deleted_aggregated_observations: number;
  deleted_sst_observations: number;
  total_deleted: number;
  cleanup_timestamp: string;
}

export const DataCleanupPanel: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CleanupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCleanup = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data, error } = await supabase
        .rpc('cleanup_observation_data');

      if (error) {
        console.error(error);
        setError(error.message);
      } else {
        console.log(data);
        setResult(data);
      }
    } catch (err) {
      setError('Failed to cleanup data');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trash2 className="h-5 w-5" />
          Data Cleanup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Clean up old observation data to optimize database performance.
        </p>
        
        <Button 
          onClick={handleCleanup}
          disabled={isLoading}
          className="w-full"
          variant="destructive"
        >
          {isLoading ? 'Cleaning...' : 'Run Cleanup'}
        </Button>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {result && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <p>Cleanup completed successfully!</p>
                <p>Raw observations deleted: {result.deleted_raw_observations}</p>
                <p>Aggregated observations deleted: {result.deleted_aggregated_observations}</p>
                <p>SST observations deleted: {result.deleted_sst_observations}</p>
                <p><strong>Total deleted: {result.total_deleted}</strong></p>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};