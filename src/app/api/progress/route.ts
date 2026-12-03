import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { EYE_HEIGHT, WORLD_BOUNDS } from '@/lib/coordinates';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const progress = await prisma.explorationProgress.findUnique({
      where: { userId: session.user.id },
    });

    if (!progress) {
      return NextResponse.json({ progress: null });
    }

    return NextResponse.json({
      progress: {
        posX: progress.posX,
        posY: progress.posY,
        posZ: progress.posZ,
        yaw: progress.yaw,
        visitedLandmarks: Array.isArray(progress.visitedLandmarks)
          ? progress.visitedLandmarks
          : [],
        collectedFlowers: Array.isArray(progress.collectedFlowers)
          ? progress.collectedFlowers
          : [],
        collectedConstellations: Array.isArray(progress.collectedConstellations)
          ? progress.collectedConstellations
          : [],
        savedPhotos: Array.isArray(progress.savedPhotos)
          ? progress.savedPhotos
          : [],
        updatedAt: progress.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('[GET /api/progress] error:', error);
    return NextResponse.json(
      { error: 'Failed to load exploration progress' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const posX = Number(body.posX);
    const posY = Number(body.posY ?? EYE_HEIGHT);
    const posZ = Number(body.posZ);
    const yaw = Number(body.yaw ?? 0);

    if (
      !Number.isFinite(posX) ||
      !Number.isFinite(posY) ||
      !Number.isFinite(posZ) ||
      !Number.isFinite(yaw)
    ) {
      return NextResponse.json(
        { error: 'Invalid coordinate payload' },
        { status: 400 }
      );
    }

    const clampedX = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, posX));
    const clampedZ = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, posZ));
    const visitedLandmarks: string[] = Array.isArray(body.visitedLandmarks)
      ? Array.from(
          new Set<string>(
            body.visitedLandmarks.filter(
              (item: unknown): item is string =>
                typeof item === 'string' && item.length <= 64
            )
          )
        )
      : [];

    const collectedFlowers: string[] = Array.isArray(body.collectedFlowers)
      ? Array.from(
          new Set<string>(
            body.collectedFlowers.filter(
              (item: unknown): item is string =>
                typeof item === 'string' && item.length <= 64
            )
          )
        )
      : [];

    const collectedConstellations: string[] = Array.isArray(
      body.collectedConstellations
    )
      ? Array.from(
          new Set<string>(
            body.collectedConstellations.filter(
              (item: unknown): item is string =>
                typeof item === 'string' && item.length <= 64
            )
          )
        )
      : [];

    const savedPhotos = Array.isArray(body.savedPhotos)
      ? body.savedPhotos
          .filter(
            (p: unknown): p is Record<string, unknown> =>
              typeof p === 'object' &&
              p !== null &&
              typeof (p as Record<string, unknown>).id === 'string' &&
              typeof (p as Record<string, unknown>).imageDataUrl === 'string' &&
              ((p as Record<string, unknown>).imageDataUrl as string).length <= 350000
          )
          .slice(0, 16)
          .map((p: Record<string, unknown>) => ({
            id: String(p.id),
            characterId: String(p.characterId || 'moomintroll'),
            characterNameZh: String(p.characterNameZh || '嚕嚕米'),
            takenAt: String(p.takenAt || new Date().toISOString()),
            imageDataUrl: String(p.imageDataUrl),
            borderFlowerId:
              typeof p.borderFlowerId === 'string' ? p.borderFlowerId : null,
          }))
      : [];

    const saved = await prisma.explorationProgress.upsert({
      where: { userId: session.user.id },
      update: {
        posX: clampedX,
        posY,
        posZ: clampedZ,
        yaw,
        visitedLandmarks,
        collectedFlowers,
        collectedConstellations,
        savedPhotos,
      },
      create: {
        userId: session.user.id,
        posX: clampedX,
        posY,
        posZ: clampedZ,
        yaw,
        visitedLandmarks,
        collectedFlowers,
        collectedConstellations,
        savedPhotos,
      },
    });

    return NextResponse.json({
      progress: {
        posX: saved.posX,
        posY: saved.posY,
        posZ: saved.posZ,
        yaw: saved.yaw,
        visitedLandmarks: saved.visitedLandmarks,
        collectedFlowers: saved.collectedFlowers,
        collectedConstellations: saved.collectedConstellations,
        savedPhotos: saved.savedPhotos,
        updatedAt: saved.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('[PUT /api/progress] error:', error);
    return NextResponse.json(
      { error: 'Failed to save exploration progress' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Support navigator.sendBeacon which uses POST
  return PUT(request);
}
