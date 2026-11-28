# visit-urls (Phase 1 + 2)

Free, no-login URL shortener on Cloudflare Pages + D1.

## Deploy
1. Create a GitHub repo and push this folder.
2. Cloudflare > Workers & Pages > Create > Pages > Connect to Git. Project name: `visit-urls`. Build command: none. Output directory: `public`.
3. Create D1: `npx wrangler d1 create visit-urls-db` and paste the id in wrangler.toml.
4. Run schema: `npx wrangler d1 execute visit-urls-db --remote --file=schema.sql`
5. Pages project > Settings > Functions > D1 bindings: add variable `DB` = visit-urls-db (Production and Preview).
6. Push again. Open https://visit-urls.pages.dev
