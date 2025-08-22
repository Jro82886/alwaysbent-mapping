import { Request, Response } from 'express';
import fetch from 'node-fetch';
import { kvGet, kvSet } from './cache';

const WMS_WHITELIST = process.env.WMS_WHITELIST?.split(',') || [
  'https://marine.rutgers.edu/thredds/wms',
  'https://nomads.ncep.noaa.gov/thredds/wms'
];

async function retryFetch(url: string, retries = 3): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return response;
      }
      if (response.status >= 500 && i < retries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
      const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

export default async function proxy(req: Request, res: Response) {
  const { url } = req.query;
  
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'url parameter required' });
  }

  // Check whitelist
  const isWhitelisted = WMS_WHITELIST.some(base => url.startsWith(base));
  if (!isWhitelisted) {
    return res.status(403).json({ error: 'URL not whitelisted' });
  }

  try {
    // Check cache for GetCapabilities and GetMap requests
    const cacheKey = `proxy:${url}`;
    const isGetCaps = url.includes('GetCapabilities');
    const isGetMap = url.includes('GetMap');
    
    if (isGetCaps || isGetMap) {
      const cached = await kvGet(cacheKey);
      if (cached) {
        const { data, contentType } = cached as any;
        res.set('Content-Type', contentType);
        return res.send(Buffer.from(data, 'base64'));
      }
    }

    const response = await retryFetch(url);
    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    
    if (response.ok) {
      const buffer = await response.buffer();
      
      // Cache successful responses
      if (isGetCaps) {
        await kvSet(cacheKey, { 
          data: buffer.toString('base64'), 
          contentType 
        }, 3600); // 1 hour
      } else if (isGetMap) {
        await kvSet(cacheKey, { 
          data: buffer.toString('base64'), 
          contentType 
        }, 120); // 2 minutes
      }
      
      res.set('Content-Type', contentType);
      res.send(buffer);
    } else {
      res.status(response.status).json({ 
        error: `Upstream error: ${response.status}` 
      });
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Proxy request failed' });
  }
}