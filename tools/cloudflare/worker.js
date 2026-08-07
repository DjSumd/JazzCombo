/* Cloudflare Worker: serves the class audio from an R2 bucket, protected by
   a shared class password. The app requests files as
       https://<worker>/<file name>?k=<class password>
   and the worker checks ?k= against the CLASS_KEY secret. Range requests are
   supported (and clamped to the file's real size) so seeking, A to B looping
   and speed control work on every browser, including Safari's strict
   boundary probes. */

const TYPES = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
};

function parseRange(header) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (!m[1] && !m[2])) return null;
  if (m[1] === "") return { suffix: parseInt(m[2], 10) };
  const offset = parseInt(m[1], 10);
  if (m[2] === "") return { offset };
  return { offset, end: parseInt(m[2], 10) };
}

function baseHeaders(key, size) {
  const headers = new Headers();
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "private, max-age=3600");
  const ext = key.split(".").pop().toLowerCase();
  if (TYPES[ext]) headers.set("Content-Type", TYPES[ext]);
  if (size != null) headers.set("Content-Length", String(size));
  return headers;
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    const url = new URL(request.url);
    const key = decodeURIComponent(url.pathname.slice(1));
    if (!key) return new Response("Combo 2 audio server", { status: 200 });
    if (url.searchParams.get("k") !== env.CLASS_KEY) {
      return new Response("Not authorised", { status: 403 });
    }

    const head = await env.AUDIO.head(key);
    if (!head) return new Response("Not found", { status: 404 });
    const size = head.size;

    /* HEAD: answer from metadata alone, no body read. */
    if (request.method === "HEAD") {
      return new Response(null, { status: 200, headers: baseHeaders(key, size) });
    }

    const range = parseRange(request.headers.get("Range"));
    if (range) {
      /* Clamp to what the object can actually satisfy. R2 throws on
         out-of-bounds ranges rather than returning null, and an honest
         416 beats an accidental 500. */
      let start, end;
      if (range.suffix != null) {
        if (range.suffix <= 0) {
          const h = baseHeaders(key, null);
          h.set("Content-Range", "bytes */" + size);
          return new Response("Range not satisfiable", { status: 416, headers: h });
        }
        start = Math.max(0, size - range.suffix);
        end = size - 1;
      } else {
        start = range.offset;
        end = range.end != null ? Math.min(range.end, size - 1) : size - 1;
      }
      if (start >= size || end < start) {
        const h = baseHeaders(key, null);
        h.set("Content-Range", "bytes */" + size);
        return new Response("Range not satisfiable", { status: 416, headers: h });
      }
      const object = await env.AUDIO.get(key, { range: { offset: start, length: end - start + 1 } });
      if (!object) return new Response("Not found", { status: 404 });
      const headers = baseHeaders(key, end - start + 1);
      headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
      return new Response(object.body, { status: 206, headers });
    }

    const object = await env.AUDIO.get(key);
    if (!object) return new Response("Not found", { status: 404 });
    return new Response(object.body, { status: 200, headers: baseHeaders(key, size) });
  },
};
