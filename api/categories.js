// Vercel serverless function: /api/categories
// Returns category names + counts (via aggregation) to populate the tabs.

const INDEX = "places";

export default async function handler(req, res) {
  const { OPENSEARCH_URL, OPENSEARCH_USER, OPENSEARCH_PASS } = process.env;

  if (!OPENSEARCH_URL || !OPENSEARCH_USER || !OPENSEARCH_PASS) {
    return res.status(500).json({ error: "Server is missing OpenSearch configuration." });
  }

  const auth = Buffer.from(`${OPENSEARCH_USER}:${OPENSEARCH_PASS}`).toString("base64");

  const body = {
    size: 0,
    aggs: {
      categories: {
        terms: { field: "category.raw", size: 60, order: { _count: "desc" } },
      },
    },
  };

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
    const categories = data.aggregations.categories.buckets.map((b) => ({
      name: b.key,
      count: b.doc_count,
    }));

    return res.status(200).json({ categories });
  } catch (err) {
    return res.status(500).json({ error: "Proxy error", detail: String(err) });
  }
}
