import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

// Whitelist of allowed ocean data hosts
const ALLOWED_HOSTS = [
  'nomads.ncep.noaa.gov',
  'tds.marine.rutgers.edu', 
  'coastwatch.pfeg.noaa.gov',
  'oceandata.sci.gsfc.nasa.gov',
  'geoserver.alwaysbent.com',
  'services.arcgis.com',
  'server.arcgisonline.com',
  'nowcoast.noaa.gov',
  'thredds.ucar.edu',
  'podaac.jpl.nasa.gov'
];

function isAllowedHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname;
    return ALLOWED_HOSTS.some(allowed => 
      hostname === allowed || hostname.endsWith('.' + allowed)
    );
  } catch {
    return false;
  }
}

// Handle preflight OPTIONS requests
router.options('/get', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.sendStatus(200);
});

// Secure proxy endpoint for ocean data requests (no referrer checks)
router.get('/get', async (req, res) => {
  // Set CORS headers for cross-origin requests
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  try {
    const { url, ...params } = req.query;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    if (!isAllowedHost(url)) {
      return res.status(403).json({ 
        error: 'Host not whitelisted',
        allowed: ALLOWED_HOSTS 
      });
    }

    // Build query string from remaining parameters
    const queryString = new URLSearchParams(params as Record<string, string>).toString();
    const fullUrl = queryString ? `${url}?${queryString}` : url;

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'AlwaysBent-Fishing-Intelligence/1.0',
        'Accept': 'image/png,image/jpeg,application/xml,text/xml,*/*'
      },
      timeout: 30000
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Upstream error: ${response.status} ${response.statusText}`
      });
    }

    // Forward response headers
    const contentType = response.headers.get('content-type');
    if (contentType) res.set('Content-Type', contentType);
    
    // Stream response
    response.body?.pipe(res);
    
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Proxy request failed' 
    });
  }
});

export default router;
