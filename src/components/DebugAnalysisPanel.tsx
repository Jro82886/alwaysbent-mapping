import { useState } from "react";
import callFn from "@/lib/callFn";
import { TEST_BBOXES, validateBbox } from "@/lib/bboxValidation";

export default function DebugAnalysisPanel() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function testFunction() {
    setLoading(true);
    setResult(null);
    
    // Test payload - use known good bbox
    const testPayload = {
      bbox: TEST_BBOXES.HUDSON_LINDENKOHL, // Known good bbox
      date: "2025-01-17", // Today's date
      horizon: "36h"
    };
    
    // Validate bbox before sending
    const bboxError = validateBbox(testPayload.bbox);
    if (bboxError) {
      setResult({ success: false, error: `Bbox validation failed: ${bboxError}` });
      setLoading(false);
      return;
    }
    
    console.log("Testing fishing-intelligence with payload:", testPayload);
    
    try {
      const data = await callFn("fishing-intelligence", testPayload);
      console.log("Success response:", data);
      setResult({ success: true, data });
    } catch (error: any) {
      console.error("Error response:", error);
      setResult({ success: false, error: error.message, stack: error.stack });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
      <h3 className="font-bold text-lg mb-3">Debug Analysis Function</h3>
      
      <button 
        onClick={testFunction}
        disabled={loading}
        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:bg-gray-400 mb-3"
      >
        {loading ? "Testing..." : "Test fishing-intelligence"}
      </button>
      
      {result && (
        <div className="mt-3">
          <h4 className="font-semibold mb-2">
            {result.success ? "✅ Success" : "❌ Error"}
          </h4>
          <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-96">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}