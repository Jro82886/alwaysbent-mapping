'use client';

import { 
  myFeatureGate, 
  advancedAnalyticsFlag, 
  vesselTrackingFlag, 
  hotspotCalculationsFlag,
  showSummerSale 
} from '@/lib/flags';
      <h2 className="text-xl font-bold">Feature Flags Demo</h2>
      
      {/* Summer Sale Banner Example */}
      <div className="mb-4">
        <showSummerSale.Enabled fallback={<div className="p-2 bg-gray-100 rounded">Summer sale banner is hidden</div>}>
          <div className="p-4 bg-orange-100 border-l-4 border-orange-500 rounded">
            🌞 Summer Sale Banner is Active! (20% off)
          </div>
        </showSummerSale.Enabled>
      </div>
      
      <div className="space-y-2">
        <div className="p-2 border rounded">
          <strong>My Feature Gate:</strong>
          <myFeatureGate.Enabled fallback={<span className="text-red-500"> Disabled</span>}>
            <span className="text-green-500"> Enabled</span>
          </myFeatureGate.Enabled>
        </div>

        <div className="p-2 border rounded">
          <strong>Advanced Analytics:</strong>
          <advancedAnalyticsFlag.Enabled fallback={<span className="text-red-500"> Disabled</span>}>
            <span className="text-green-500"> Enabled</span>
          </advancedAnalyticsFlag.Enabled>
        </div>

        <div className="p-2 border rounded">
          <strong>Vessel Tracking:</strong>
          <vesselTrackingFlag.Enabled fallback={<span className="text-red-500"> Disabled</span>}>
            <span className="text-green-500"> Enabled</span>
          </vesselTrackingFlag.Enabled>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-semibold">Usage Examples:</h3>
        <pre className="bg-gray-100 p-2 rounded text-sm">
{`<myFeatureGate.Enabled>
  <AdvancedFeature />
</myFeatureGate.Enabled>

<vesselTrackingFlag.Enabled fallback={<BasicMap />}>
  <EnhancedMapWithVessels />
</vesselTrackingFlag.Enabled>`}
        </pre>
      </div>
    </div>
  );
}