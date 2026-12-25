#!/bin/sh
set -e

echo "Waiting for PostgreSQL database..."
until nc -z postgres 5432; do
  sleep 1
done
echo "PostgreSQL is reachable."

echo "Synchronizing Prisma schema..."
node ./node_modules/prisma/build/index.js db push --skip-generate

echo "Running idempotent seed script..."
node prisma/seed.cjs

echo "Starting Bharat Defence portal on port ${PORT:-3000}..."
exec "$@"
