'use client';

import Link from 'next/link';
import ProtectedShell from '@/components/ProtectedShell';
import { useAuth } from '@/components/AuthProvider';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedShell>
      <div className="admin-page-header">
        <h1>Dashboard</h1>
      </div>
      <div className="admin-card-grid">
        <Link href="/projects" className="admin-card-link">
          <h2>Projects</h2>
          <p>Create, edit and delete portfolio projects.</p>
        </Link>
        <Link href="/team" className="admin-card-link">
          <h2>Team</h2>
          <p>Manage team member profile cards.</p>
        </Link>
        {user?.role === 'superadmin' && (
          <Link href="/users" className="admin-card-link">
            <h2>Users</h2>
            <p>Grant and revoke login access for team members.</p>
          </Link>
        )}
      </div>
    </ProtectedShell>
  );
}
