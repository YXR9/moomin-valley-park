import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isGoogleAuthConfigured } from '@/lib/auth';

export async function GET() {
  let dbConnected = false;
  if (process.env.DATABASE_URL) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    status: 'ok',
    dbConnected,
    googleAuthConfigured: isGoogleAuthConfigured,
    timestamp: new Date().toISOString(),
  });
}
