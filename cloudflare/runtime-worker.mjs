/**
 * Unified Cloudflare Pages (_worker.js) & Cloudflare Workers (Static Assets)
 * runtime guard for Astral IV's compiled character runtime packs (/runtime/*).
 *
 * Ensures compiled runtime character payloads (.apak) are only served to
 * same-origin requests initiated by the live Astral IV web application —
 * preventing direct file downloads, indexing, or cross-site hotlinking —
 * while keeping all other routes on the static CDN.
 */

function isAllowedRuntimeRequest(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return false;
  }

  // Must carry the in-app client fetch header (prevents plain URL / browser-bar downloads)
  if (request.headers.get('X-Astral-Client') !== '1') {
    return false;
  }

  // Never serve directly as a top-level document navigation
  const fetchMode = (request.headers.get('Sec-Fetch-Mode') || '').toLowerCase();
  const fetchDest = (request.headers.get('Sec-Fetch-Dest') || '').toLowerCase();
  if (fetchMode === 'navigate' || fetchDest === 'document') {
    return false;
  }

  const url = new URL(request.url);

  // Enforce same-origin when browser Fetch Metadata is present
  const fetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin') {
    return false;
  }

  // Enforce same-origin Origin header if present
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) {
    return false;
  }

  // Enforce same-origin Referer if present
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      if (new URL(referer).origin !== url.origin) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/runtime/')) {
      if (!isAllowedRuntimeRequest(request)) {
        return new Response('Forbidden', {
          status: 403,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      const assetRes = await env.ASSETS.fetch(request);
      if (!assetRes.ok) {
        return assetRes;
      }

      const headers = new Headers(assetRes.headers);
      headers.set('Content-Type', 'application/octet-stream');
      headers.set('Content-Disposition', 'inline');
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Cache-Control', 'private, max-age=31536000, immutable');
      headers.set('Vary', 'X-Astral-Client, Sec-Fetch-Site');

      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
