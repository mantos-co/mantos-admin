'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedShell from '@/components/ProtectedShell';
import { useAuth } from '@/components/AuthProvider';
import { listTeam, deleteTeamMember, ApiError } from '@/lib/api';
import { canManageTeamMember } from '@/lib/permissions';
import type { TeamMember } from '@/lib/types';

function TeamList() {
  const { user } = useAuth();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setTeam(await listTeam());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}'s card? This also removes their login access. This cannot be undone.`)) return;
    try {
      await deleteTeamMember(id);
      setTeam((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete team member');
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <h1>Team</h1>
        {user?.role === 'superadmin' && (
          <Link href="/team/new" className="admin-btn admin-btn-primary">
            + New team member
          </Link>
        )}
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-status">Loading…</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {team.map((m) => {
                const canEdit = user ? canManageTeamMember(user, m) : false;
                return (
                  <tr key={m._id}>
                    <td>{m.name}</td>
                    <td className="admin-muted">{m.role}</td>
                    <td className="admin-muted">{m.email}</td>
                    <td>
                      <div className="admin-table-actions">
                        {canEdit && (
                          <Link href={`/team/${m._id}/edit`} className="admin-btn">
                            Edit
                          </Link>
                        )}
                        {user?.role === 'superadmin' && (
                          <button className="admin-btn admin-btn-danger" onClick={() => handleDelete(m._id, m.name)}>
                            Delete
                          </button>
                        )}
                        {!canEdit && user?.role !== 'superadmin' && <span className="admin-muted">View only</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {team.length === 0 && (
                <tr>
                  <td colSpan={4} className="admin-muted">
                    No team members yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function TeamPage() {
  return (
    <ProtectedShell>
      <TeamList />
    </ProtectedShell>
  );
}
