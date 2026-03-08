export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const streamPath = url.pathname.replace('/radio/', '');
  
  // Proxy to your stream server
  const streamUrl = `http://213.177.248.80:8002/${streamPath}`;
  
  const response = await fetch(streamUrl, {
    method: request.method,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Cloudflare-Worker)',
      'Accept': '*/*'
    }
  });
  
  // Add CORS headers
  const newResponse = new Response(response.body, response);
  newResponse.headers.set('Access-Control-Allow-Origin', '*');
  newResponse.headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  newResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type, Range');
  
  // Preserve Shoutcast/Icecast headers
  const icyMeta = response.headers.get('Icy-MetaData');
  if (icyMeta) newResponse.headers.set('Icy-MetaData', icyMeta);
  
  return newResponse;
}
