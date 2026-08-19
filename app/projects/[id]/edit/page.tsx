'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedShell from '@/components/ProtectedShell';
import ProjectForm from '@/components/ProjectForm';
import { useAuth } from '@/components/AuthProvider';
import { listTeam, listProjects, updateProject } from '@/lib/api';
import { canManageProject } from '@/lib/permissions';
import type { Project, TeamMemberSummary } from '@/lib/types';

function EditProjectForm() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [team, setTeam] = useState<TeamMemberSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listProjects(), listTeam()])
      .then(([projects, members]) => {
        setProject(projects.find((p) => p._id === params.id) ?? null);
        setTeam(members.map((m) => ({ _id: m._id, slug: m.slug, name: m.name, role: m.role })));
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="admin-status">Loading…</div>;
  if (!project) return <div className="admin-status">Project not found.</div>;
  if (!user || !canManageProject(user, project)) {
    return <div className="admin-status">You don&apos;t have access to edit this project.</div>;
  }

  return (
    <ProjectForm
      initial={project}
      teamOptions={team}
      submitLabel="Save changes"
      onSubmit={async (data) => {
        await updateProject(project._id, data);
        router.push('/projects');
      }}
    />
  );
}

export default function EditProjectPage() {
  return (
    <ProtectedShell>
      <div className="admin-page-header">
        <h1>Edit project</h1>
      </div>
      <EditProjectForm />
    </ProtectedShell>
  );
}
