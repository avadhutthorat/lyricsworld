// Cloudflare Worker: forwards four fixed Musixmatch calls and keeps the API key off the site.
const API = "https://api.musixmatch.com/ws/1.1";

// Only these requests are allowed, so this can't be used as an open proxy.
const upstreamRequest = ({ pathname, searchParams }) => {
  if (pathname === "/tracks/top") {
    return ["chart.tracks.get", { chart_name: "top", page: 1, page_size: 10, country: "in", f_has_lyrics: 1 }];
  }
  if (pathname === "/tracks/search") {
    const q = (searchParams.get("q") || "").trim().slice(0, 100);
    return q ? ["track.search", { q_track: q, page: 1, page_size: 10, s_track_rating: "desc" }] : null;
  }
  const match = pathname.match(/^\/tracks\/(\d{1,12})(\/lyrics)?$/);
  return match ? [match[2] ? "track.lyrics.get" : "track.get", { track_id: match[1] }] : null;
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = env.ALLOWED_ORIGINS.split(",").includes(origin);
    const reply = (status, body, headers = {}) =>
      new Response(JSON.stringify(body), {
        status,
        headers: {
          "Content-Type": "application/json",
          Vary: "Origin",
          ...(allowed && { "Access-Control-Allow-Origin": origin }),
          ...headers
        }
      });

    if (!allowed) return reply(403, { error: "Origin not allowed" });
    if (request.method !== "GET") return reply(405, { error: "Only GET is supported" });

    const target = upstreamRequest(new URL(request.url));
    if (!target) return reply(404, { error: "Unknown request" });

    if (env.RATE_LIMITER) {
      const key = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.RATE_LIMITER.limit({ key });
      if (!success) return reply(429, { error: "Too many requests" });
    }

    const [method, params] = target;
    const query = new URLSearchParams({ ...params, apikey: env.MUSIXMATCH_API_KEY });
    try {
      const res = await fetch(`${env.MUSIXMATCH_URL || API}/${method}?${query}`);
      const data = await res.json();
      // Musixmatch reports errors inside the body, usually with HTTP 200.
      const code = data.message.header.status_code;
      if (code !== 200) {
        console.error(`Musixmatch ${method} returned ${code}`);
        return reply(code === 404 ? 404 : 502, { error: `Musixmatch returned ${code}` });
      }
      return reply(200, data, { "Cache-Control": "public, max-age=3600" });
    } catch (err) {
      console.error(`Musixmatch ${method} failed: ${err.name}`);
      return reply(502, { error: "Musixmatch is unavailable" });
    }
  }
};
