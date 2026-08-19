'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { logout as apiLogout } from '@/lib/api';
import type { Role } from '@/lib/types';

export default function ProtectedShell({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: Role;
}) {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  const handleLogout = async () => {
    await apiLogout();
    setUser(null);
    router.replace('/login');
  };

  if (loading) return <div className="admin-status">Loading…</div>;
  if (!user) return null;
  if (role && user.role !== role) {
    return <div className="admin-status">You don&apos;t have access to this page.</div>;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          MANTOS
          <span>Admin</span>
        </div>
        <nav className="admin-nav">
          <Link href="/">Dashboard</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/team">Team</Link>
          {user.role === 'superadmin' && <Link href="/users">Users</Link>}
        </nav>
        <div className="admin-user">
          <div>{user.email}</div>
          <span className="admin-role">{user.role === 'superadmin' ? 'Superadmin' : 'Team member'}</span>
          <button className="admin-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
