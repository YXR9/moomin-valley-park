import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

export default async function AdminRoutePage() {
  const alreadyAdmin = await isAdminAuthenticated();
  if (alreadyAdmin) {
    redirect('/');
  }

  return <AdminLoginForm />;
}
