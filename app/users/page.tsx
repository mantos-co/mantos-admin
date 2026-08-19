'use client';

import { useEffect, useState } from 'react';
import ProtectedShell from '@/components/ProtectedShell';
import { listUsers, createUser, updateUser, deleteUser, listTeam, ApiError } from '@/lib/api';
import type { AdminAccount, Role, TeamMemberSummary } from '@/lib/types';

function CreateUserForm({ team, onCreated }: { team: TeamMemberSummary[]; onCreated: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('team_member');
  const [teamMemberId, setTeamMemberId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (role === 'team_member' && !teamMemberId) {
      setError('Choose which team member this account belongs to.');
      return;
    }
    setSubmitting(true);
    try {
      await createUser({
        email,
        password,
        role,
        teamMemberId: role === 'team_member' ? teamMemberId : null,
      });
      setEmail('');
      setPassword('');
      setTeamMemberId('');
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit} style={{ marginBottom: 40 }}>
      {error && <div className="admin-error">{error}</div>}
      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="new-email">Email</label>
          <input id="new-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="admin-field">
          <label htmlFor="new-password">Temporary password</label>
          <input
            id="new-password"
            type="text"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>
      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="new-role">Role</label>
          <select id="new-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="team_member">Team member</option>
            <option value="superadmin">Superadmin</option>
          </select>
        </div>
        {role === 'team_member' && (
          <div className="admin-field">
            <label htmlFor="new-team-member">Linked team member</label>
            <select id="new-team-member" value={teamMemberId} onChange={(e) => setTeamMemberId(e.target.value)}>
              <option value="">Select…</option>
              {team.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} · {m.role}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="admin-form-actions">
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create login account'}
        </button>
      </div>
    </form>
  );
}

function ResetPasswordRow({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await updateUser(userId, { password });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reset password');
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-repeat-row" style={{ marginTop: 8 }}>
      <div className="admin-field" style={{ margin: 0 }}>
        <input
          type="text"
          placeholder="New password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <span className="admin-hint" style={{ color: 'var(--danger)' }}>{error}</span>}
      </div>
      <button type="button" className="admin-btn admin-btn-primary" disabled={submitting || password.length < 8} onClick={submit}>
        Save
      </button>
      <button type="button" className="admin-btn" onClick={onDone}>
        Cancel
      </button>
    </div>
  );
}

function UsersList() {
  const [users, setUsers] = useState<AdminAccount[]>([]);
  const [team, setTeam] = useState<TeamMemberSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [userList, teamList] = await Promise.all([listUsers(), listTeam()]);
      setUsers(userList);
      setTeam(teamList.map((m) => ({ _id: m._id, slug: m.slug, name: m.name, role: m.role })));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, email: string) => {
    if (!confirm(`Revoke access for ${email}?`)) return;
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to revoke access');
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <h1>Users</h1>
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-status">Loading…</div>
      ) : (
        <>
          <CreateUserForm team={team} onCreated={load} />
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Linked team member</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.email}</td>
                    <td className="admin-muted">{u.role === 'superadmin' ? 'Superadmin' : 'Team member'}</td>
                    <td className="admin-muted">{u.teamMember ? `${u.teamMember.name} · ${u.teamMember.role}` : '—'}</td>
                    <td>
                      <div className="admin-table-actions">
                        <button className="admin-btn" onClick={() => setResettingId(resettingId === u._id ? null : u._id)}>
                          Reset password
                        </button>
                        <button className="admin-btn admin-btn-danger" onClick={() => handleDelete(u._id, u.email)}>
                          Revoke
                        </button>
                      </div>
                      {resettingId === u._id && (
                        <ResetPasswordRow userId={u._id} onDone={() => setResettingId(null)} />
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="admin-muted">
                      No login accounts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

export default function UsersPage() {
  return (
    <ProtectedShell role="superadmin">
      <UsersList />
    </ProtectedShell>
  );
}
