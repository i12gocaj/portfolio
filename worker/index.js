// Solo se ejecuta para /video/* (ver run_worker_first en wrangler.jsonc).
// Los assets estaticos de Workers no responden a peticiones Range, y Safari
// en iPhone no reproduce un <video> si el servidor no devuelve 206.
// Aqui se recorta el fichero y se responde con el trozo pedido.

const CACHE = "public, max-age=604800";

export default {
  async fetch(request, env) {
    const range = request.headers.get("Range");
    const headers = new Headers(request.headers);
    headers.delete("Range");
    const asset = await env.ASSETS.fetch(new Request(request.url, { method: "GET", headers }));

    if (!asset.ok) return asset;

    const out = new Headers(asset.headers);
    out.set("Accept-Ranges", "bytes");
    out.set("Cache-Control", CACHE);

    const body = await asset.arrayBuffer();
    const size = body.byteLength;
    const match = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());

    if (!match || (match[1] === "" && match[2] === "")) {
      out.set("Content-Length", String(size));
      return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: out });
    }

    let start;
    let end;
    if (match[1] === "") {
      // bytes=-N: los ultimos N bytes.
      start = Math.max(0, size - Number(match[2]));
      end = size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
    }

    if (start >= size || start > end) {
      out.delete("Content-Length");
      out.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers: out });
    }

    out.set("Content-Range", `bytes ${start}-${end}/${size}`);
    out.set("Content-Length", String(end - start + 1));
    const slice = request.method === "HEAD" ? null : body.slice(start, end + 1);
    return new Response(slice, { status: 206, headers: out });
  },
};
