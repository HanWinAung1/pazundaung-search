// Vercel serverless function: /api/search
//
// The browser never talks to OpenSearch directly. It calls this function,
// which holds the OpenSearch credentials as Vercel environment variables
// (set these in your Vercel project settings, not in code):
//
//   OPENSEARCH_URL   e.g. https://search.yourdomain.com
//   OPENSEARCH_USER  e.g. searchproxy
//   OPENSEARCH_PASS  the password from your htpasswd file

const INDEX = "places";

export default async function handler(req, res) {
  const { OPENSEARCH_URL, OPENSEARCH_USER, OPENSEARCH_PASS } = process.env;

  if (!OPENSEARCH_URL || !OPENSEARCH_USER || !OPENSEARCH_PASS) {
    return res.status(500).json({ error: "Server is missing OpenSearch configuration." });
  }

  const q = (req.query.q || "").toString().trim();
  const category = (req.query.category || "").toString().trim();
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const size = 20;
  const from = (page - 1) * size;

  const must = [];
  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ["name^3", "address", "category"],
      },
    });
  }
  const filter = [];
  if (category) {
    filter.push({ term: { "category.raw": category } });
  }

  const query = must.length || filter.length ? { bool: { must, filter } } : { match_all: {} };

  const body = {
    query,
    from,
    size,
    sort: q ? ["_score"] : [{ "rating": { order: "desc", missing: "_last" } }],
  };

  const auth = Buffer.from(`${OPENSEARCH_USER}:${OPENSEARCH_PASS}`).toString("base64");

  try {
    const osRes = await fetch(`${OPENSEARCH_URL.replace(/\/$/, "")}/${INDEX}/_search`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!osRes.ok) {
      const errText = await osRes.text();
      return res.status(502).json({ error: "OpenSearch request failed", detail: errText });
    }

    const data = await osRes.json();
    const hits = data.hits.hits.map((h) => ({ id: h._id, ...h._source }));

    return res.status(200).json({
      total: data.hits.total.value,
      page,
      size,
      results: hits,
    });
  } catch (err) {
    return res.status(500).json({ error: "Proxy error", detail: String(err) });
  }
}
