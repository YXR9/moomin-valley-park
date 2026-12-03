import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  schemaInitPromise: Promise<void> | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Idempotently ensures all Auth.js + ExplorationProgress tables exist in PostgreSQL.
 * Guarantees zero startup failure even in minimal standalone Docker images without Prisma CLI.
 */
export function ensureDatabaseSchema(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return Promise.resolve();
  }
  if (!globalForPrisma.schemaInitPromise) {
    globalForPrisma.schemaInitPromise = (async () => {
      const statements = [
        `CREATE TABLE IF NOT EXISTS "users" (
          "id" TEXT NOT NULL,
          "name" TEXT,
          "email" TEXT,
          "emailVerified" TIMESTAMP(3),
          "image" TEXT,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "users_pkey" PRIMARY KEY ("id")
        )`,
        `CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email")`,

        `CREATE TABLE IF NOT EXISTS "accounts" (
          "id" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "type" TEXT NOT NULL,
          "provider" TEXT NOT NULL,
          "providerAccountId" TEXT NOT NULL,
          "refresh_token" TEXT,
          "access_token" TEXT,
          "expires_at" INTEGER,
          "token_type" TEXT,
          "scope" TEXT,
          "id_token" TEXT,
          "session_state" TEXT,
          CONSTRAINT "accounts_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `CREATE UNIQUE INDEX IF NOT EXISTS "accounts_provider_providerAccountId_key" ON "accounts"("provider", "providerAccountId")`,

        `CREATE TABLE IF NOT EXISTS "sessions" (
          "id" TEXT NOT NULL,
          "sessionToken" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "expires" TIMESTAMP(3) NOT NULL,
          CONSTRAINT "sessions_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `CREATE UNIQUE INDEX IF NOT EXISTS "sessions_sessionToken_key" ON "sessions"("sessionToken")`,

        `CREATE TABLE IF NOT EXISTS "verification_tokens" (
          "identifier" TEXT NOT NULL,
          "token" TEXT NOT NULL,
          "expires" TIMESTAMP(3) NOT NULL
        )`,
        `CREATE UNIQUE INDEX IF NOT EXISTS "verification_tokens_token_key" ON "verification_tokens"("token")`,
        `CREATE UNIQUE INDEX IF NOT EXISTS "verification_tokens_identifier_token_key" ON "verification_tokens"("identifier", "token")`,

        `CREATE TABLE IF NOT EXISTS "exploration_progress" (
          "userId" TEXT NOT NULL,
          "posX" DOUBLE PRECISION NOT NULL DEFAULT 0,
          "posY" DOUBLE PRECISION NOT NULL DEFAULT 1.7,
          "posZ" DOUBLE PRECISION NOT NULL DEFAULT 46,
          "yaw" DOUBLE PRECISION NOT NULL DEFAULT 0,
          "visitedLandmarks" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "collectedFlowers" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "collectedConstellations" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "savedPhotos" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "exploration_progress_pkey" PRIMARY KEY ("userId"),
          CONSTRAINT "exploration_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `ALTER TABLE "exploration_progress" ADD COLUMN IF NOT EXISTS "collectedFlowers" JSONB NOT NULL DEFAULT '[]'::jsonb`,
        `ALTER TABLE "exploration_progress" ADD COLUMN IF NOT EXISTS "collectedConstellations" JSONB NOT NULL DEFAULT '[]'::jsonb`,
        `ALTER TABLE "exploration_progress" ADD COLUMN IF NOT EXISTS "savedPhotos" JSONB NOT NULL DEFAULT '[]'::jsonb`,
      ];

      for (const sql of statements) {
        await prisma.$executeRawUnsafe(sql);
      }
    })().catch((err) => {
      // Allow retry on next request if DB was still warming up
      globalForPrisma.schemaInitPromise = undefined;
      console.error('[ensureDatabaseSchema] failed:', err);
      throw err;
    });
  }
  return globalForPrisma.schemaInitPromise;
}
