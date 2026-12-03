import { NextResponse } from 'next/server';
import { ensureDatabaseSchema, prisma } from '@/lib/prisma';
import { isGoogleAuthConfigured } from '@/lib/auth';

export async function GET() {
  let dbConnected = false;
  let tablesReady = false;
  let dbError: string | null = null;

  if (process.env.DATABASE_URL) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;
      await ensureDatabaseSchema();
      await prisma.user.count();
      await prisma.explorationProgress.count();
      tablesReady = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Unknown DB error';
    }
  }

  return NextResponse.json({
    status: 'ok',
    dbConnected,
    tablesReady,
    googleAuthConfigured: isGoogleAuthConfigured,
    ...(dbError ? { dbError } : {}),
    timestamp: new Date().toISOString(),
  });
}
