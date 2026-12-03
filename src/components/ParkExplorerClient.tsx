'use client';

import dynamic from 'next/dynamic';
import { TopBarHud } from '@/components/hud/TopBarHud';
import { MiniMap } from '@/components/hud/MiniMap';
import { StoryModals } from '@/components/hud/StoryModals';
import { ProgressSyncManager } from '@/components/hud/ProgressSyncManager';
import { MobileControls } from '@/components/hud/MobileControls';

// Load Three.js Canvas strictly on the client
const ParkScene = dynamic(
  () => import('@/components/canvas/ParkScene').then((mod) => mod.ParkScene),
  { ssr: false }
);

interface ParkExplorerClientProps {
  user: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  googleAuthConfigured: boolean;
  isAdmin: boolean;
}

export function ParkExplorerClient({
  user,
  googleAuthConfigured,
  isAdmin,
}: ParkExplorerClientProps) {
  return (
    <main className="park-app-shell">
      <ParkScene />
      <ProgressSyncManager isAuthenticated={Boolean(user?.id)} />
      <TopBarHud
        user={user}
        googleAuthConfigured={googleAuthConfigured}
        isAdmin={isAdmin}
      />
      <MiniMap />
      <MobileControls />
      <StoryModals />
    </main>
  );
}
