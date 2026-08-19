'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedShell from '@/components/ProtectedShell';
import ProjectForm from '@/components/ProjectForm';
import { listTeam, createProject } from '@/lib/api';
import type { TeamMemberSummary } from '@/lib/types';

function NewProjectForm() {
  const router = useRouter();
  const [team, setTeam] = useState<TeamMemberSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTeam()
      .then((members) => setTeam(members.map((m) => ({ _id: m._id, slug: m.slug, name: m.name, role: m.role }))))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-status">Loading…</div>;

  return (
    <ProjectForm
      teamOptions={team}
      submitLabel="Create project"
      onSubmit={async (data) => {
        await createProject(data);
        router.push('/projects');
      }}
    />
  );
}

export default function NewProjectPage() {
  return (
    <ProtectedShell>
      <div className="admin-page-header">
        <h1>New project</h1>
      </div>
      <NewProjectForm />
    </ProtectedShell>
  );
}
