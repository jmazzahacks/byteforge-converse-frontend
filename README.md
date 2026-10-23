# byteforge-converse-frontend

**Reference / demo** Next.js UI for [`byteforge-converse-backend`](../byteforge-converse-backend). This is not a product site — it has no auth, no internationalization, no design system. It exists so the API client and backend can be exercised end-to-end in a browser.

Real consumers should install [`@jmazzahacks/byteforge-converse-api-js`](../byteforge-converse-api-js) directly into their own Next.js apps and build their own UI on top.

## Stack

- Next.js 15.5.28+ (App Router) + React 18
- sharp 0.35.5+; Docker uses Node.js 24.22.1
- TypeScript (strict)
- Tailwind CSS 3
- `@jmazzahacks/byteforge-converse-api-js` via GitHub

## Setup

```bash
cp .env.example .env.local       # then point NEXT_PUBLIC_CONVERSE_API_URL at your backend

npm ci
npm run dev                       # http://localhost:3000
```

The backend defaults to `http://localhost:5252` (see `byteforge-converse-backend/byteforge_converse_backend.py`).

## Scripts

- `npm run dev` — Next.js dev server
- `npm run build` — production build (standalone output)
- `npm run start` — run the standalone build
- `npm run typecheck` — `tsc --noEmit`

## Docker

```bash
docker build --pull \
  --build-arg NEXT_PUBLIC_CONVERSE_API_URL=https://converse.example.com \
  -t byteforge-converse-frontend:dev .

docker run --rm -p 3000:3000 byteforge-converse-frontend:dev
```

The committed lockfile is required for Docker builds (`npm ci`). Keep the explicit
`sharp` dependency at 0.35.5 or newer: Next.js 15 permits older sharp versions.
All Docker stages use the same patched Node version; use `--pull` when rebuilding.

`NEXT_PUBLIC_CONVERSE_API_URL` must be passed as a `--build-arg` because Next.js bakes `NEXT_PUBLIC_*` values into the client bundle at build time — changing it at container runtime has no effect on the browser bundle.

## License

O'Saasy License — see [LICENSE](LICENSE).

## Author

Jason Byteforge ([@jmazzahacks](https://github.com/jmazzahacks)) — jason@reallybadapps.com
