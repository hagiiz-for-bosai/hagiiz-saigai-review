// HagiiZ 災害レビュー：ページを返す前に通る門番（2026-12-14）
// 論文の公開まで、AIの会社のロボットを実際に止める。robots.txt（お願い）だけでは守られないため。
// 公開してよくなったら、wrangler.jsonc の "main" と "run_worker_first" の2行を消せば元に戻る。
const AI = /(GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|Claude-Web|anthropic-ai|Google-Extended|Google-CloudVertexBot|Gemini-Deep-Research|Applebot-Extended|PerplexityBot|Perplexity-User|CCBot|Bytespider|meta-externalagent|meta-externalfetcher|FacebookBot|Amazonbot|cohere-ai|cohere-training-data-crawler|MistralAI-User|DuckAssistBot|YouBot|Diffbot|ImagesiftBot|Omgilibot|Timpibot|PetalBot|AI2Bot|Ai2Bot-Dolma)/i;

export default {
  async fetch(request, env) {
    const ua = request.headers.get("user-agent") || "";
    if (AI.test(ua)) {
      return new Response("AIによる取り込みはお断りしています。 / AI crawling is not permitted.", {
        status: 403, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, noai" }
      });
    }
    const url = new URL(request.url);
    // 地図の元データは、このサイトのページから読むときだけ渡す（一括で直接持っていくのを防ぐ）
    if (url.pathname.startsWith("/static/data/")) {
      const site = request.headers.get("sec-fetch-site");
      const ref = request.headers.get("referer") || "";
      const ok = site === "same-origin" || (!site && ref.startsWith(url.origin + "/"));
      if (!ok) return new Response("このデータは、サイトの地図からご覧ください。", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const res = await env.ASSETS.fetch(request);
    if (url.pathname.startsWith("/static/data/")) {
      const h = new Headers(res.headers); h.set("x-robots-tag", "noindex, noai"); h.set("cache-control", "private, no-store");
      return new Response(res.body, { status: res.status, headers: h });
    }
    return res;
  }
};
