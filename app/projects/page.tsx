'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedShell from '@/components/ProtectedShell';
import { useAuth } from '@/components/AuthProvider';
import { listProjects, deleteProject, ApiError } from '@/lib/api';
import { canManageProject } from '@/lib/permissions';
import type { Project } from '@/lib/types';

function ProjectsList() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setProjects(await listProjects());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete project');
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <h1>Projects</h1>
        <Link href="/projects/new" className="admin-btn admin-btn-primary">
          + New project
        </Link>
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-status">Loading…</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Domain</th>
                <th>Year</th>
                <th>Credited</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const allowed = user ? canManageProject(user, p) : false;
                return (
                  <tr key={p._id}>
                    <td>{p.title}</td>
                    <td>{p.domain}</td>
                    <td>{p.year}</td>
                    <td className="admin-muted">{p.credits.map((c) => c.name).join(', ') || '—'}</td>
                    <td>
                      <div className="admin-table-actions">
                        {allowed ? (
                          <>
                            <Link href={`/projects/${p._id}/edit`} className="admin-btn">
                              Edit
                            </Link>
                            <button className="admin-btn admin-btn-danger" onClick={() => handleDelete(p._id, p.title)}>
                              Delete
                            </button>
                          </>
                        ) : (
                          <span className="admin-muted">View only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-muted">
                    No projects yet.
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

export default function ProjectsPage() {
  return (
    <ProtectedShell>
      <ProjectsList />
    </ProtectedShell>
  );
}
