import { auth, isGoogleAuthConfigured } from '@/lib/auth';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { ParkExplorerClient } from '@/components/ParkExplorerClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let user: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null = null;

  if (process.env.DATABASE_URL) {
    try {
      const session = await auth();
      if (session?.user) {
        user = {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          image: session.user.image,
        };
      }
    } catch {
      user = null;
    }
  }

  const isAdmin = await isAdminAuthenticated();

  return (
    <ParkExplorerClient
      user={user}
      googleAuthConfigured={isGoogleAuthConfigured}
      isAdmin={isAdmin}
    />
  );
}
