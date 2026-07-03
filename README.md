# Pazundaung Directory Search

Vue 3 + Vite frontend, OpenSearch-compatible backend, deployed with:
- **Search backend**: [Bonsai.io](https://bonsai.io) free Sandbox plan (Elasticsearch/OpenSearch-compatible, fully hosted, no server to manage)
- **Frontend + API**: Vercel (Vue static build + serverless function proxy)

Your browser never talks to Bonsai directly — it calls `/api/search` and
`/api/categories`, small Vercel functions that hold the Bonsai credentials
as environment variables.

```
Browser → Vercel (Vue static + /api functions) → Bonsai (hosted, HTTPS + auth already set up)
```

## 1. Create your Bonsai cluster

1. Sign up at [bonsai.io](https://bonsai.io) and create a cluster on the
   free **Sandbox** plan.
2. On your cluster's dashboard, note down:
   - **Cluster URL** (e.g. `https://your-cluster-1234.us-east-1.bonsai.io`)
   - **Access Key** (username)
   - **Access Secret** (password)

   Bonsai also shows a single combined URL like
   `https://user:pass@your-cluster-1234.us-east-1.bonsai.io` — that's the
   same credentials, just embedded in one string. The scripts here want
   them split out (see step 2).

The free plan gives you one index, a single shard, no replication — all
fine for 752 documents.

## 2. Create the index and load the data

```bash
npm install

OPENSEARCH_URL=https://your-cluster-1234.us-east-1.bonsai.io \
OPENSEARCH_USER=<your access key> \
OPENSEARCH_PASS=<your access secret> \
npm run create-index

OPENSEARCH_URL=https://your-cluster-1234.us-east-1.bonsai.io \
OPENSEARCH_USER=<your access key> \
OPENSEARCH_PASS=<your access secret> \
npm run ingest -- ./Pazundaung_DEEP_SCAN_combined_753_.csv
```

You should see `Indexed 752 documents into "places" successfully.`

Re-running `create-index` drops and recreates the index, so it's safe to
re-ingest whenever your CSV changes.

Note: Bonsai's Sandbox plan runs Elasticsearch rather than OpenSearch
itself, but the REST API, query syntax, and bulk-indexing endpoint used
here are the same, so no code changes are needed either way.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo, import it in Vercel — it
   auto-detects Vite, no config needed.
2. In Vercel → Project → Settings → Environment Variables, add:
   - `OPENSEARCH_URL` = your Bonsai cluster URL
   - `OPENSEARCH_USER` = your access key
   - `OPENSEARCH_PASS` = your access secret
3. Deploy. `/api/search` and `/api/categories` become serverless
   functions automatically since they live in the `api/` folder.

## Local development

```bash
npm run dev
```

The frontend calls relative `/api/...` paths, so for local dev either:
- run `vercel dev` instead of `vite dev` (proxies `/api` to the real
  functions with your local `.env` values), or
- temporarily point `fetch()` calls at your Bonsai URL directly while
  developing the UI, then switch back before deploying.

## Moving off Bonsai later

If you outgrow the Sandbox plan or want to self-host on your own
DigitalOcean/aaPanel server for full control, the `docker/` folder has
everything for that path (`docker-compose.yml` + an Nginx config with
basic auth). Since both speak the same OpenSearch REST API, the only
thing that changes is the three environment variables — `api/search.js`,
`api/categories.js`, and the ingest scripts stay exactly as they are.

## Notes on the data

- 752 rows, 249 categories. Category tabs show the top ones by count.
- ~half the entries have a rating (`387/752`) — the star-stamp badge on
  cards is hidden when there isn't one, rather than showing a fake "—".
- The `name` field uses an edge-ngram analyzer so results start
  appearing as you type, matching on Burmese and Latin text alike.
- If you outgrow the 60-category cap in `/api/categories`, bump the
  `size` in that aggregation.
