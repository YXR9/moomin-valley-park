#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "[Moominvalley Park] Syncing PostgreSQL schema with Prisma..."
  node ./node_modules/prisma/build/index.js db push --skip-generate || echo "[Warning] Prisma db push failed, continuing startup..."
fi

echo "[Moominvalley Park] Starting Next.js server on port ${PORT:-3000}..."
exec node server.js
