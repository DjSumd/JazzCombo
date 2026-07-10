/* Cloudflare Worker: serves the class audio from an R2 bucket, protected by
   a shared class password. The app requests files as
       https://<worker>/<file name>?k=<class password>
   and the worker checks ?k= against the CLASS_KEY secret. Range requests are
   supported so seeking, A to B looping and speed control all work. */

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
  return { offset, length: parseInt(m[2], 10) - offset + 1 };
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

    const range = parseRange(request.headers.get("Range"));
    const object = await env.AUDIO.get(key, range ? { range } : undefined);
    if (!object) return new Response("Not found", { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Cache-Control", "private, max-age=3600");
    const ext = key.split(".").pop().toLowerCase();
    if (TYPES[ext]) headers.set("Content-Type", TYPES[ext]);

    if (range) {
      const size = object.size;
      let start, end;
      if (range.suffix != null) {
        start = size - range.suffix;
        end = size - 1;
      } else {
        start = range.offset;
        end = range.length != null ? start + range.length - 1 : size - 1;
      }
      headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
      headers.set("Content-Length", String(end - start + 1));
      return new Response(object.body, { status: 206, headers });
    }

    headers.set("Content-Length", String(object.size));
    return new Response(object.body, { status: 200, headers });
  },
};
