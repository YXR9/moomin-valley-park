import { NextRequest } from 'next/server';
import { handlers } from '@/lib/auth';
import { ensureDatabaseSchema } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  await ensureDatabaseSchema();
  return handlers.GET(request);
}

export async function POST(request: NextRequest) {
  await ensureDatabaseSchema();
  return handlers.POST(request);
}
