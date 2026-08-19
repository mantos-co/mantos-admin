'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedShell from '@/components/ProtectedShell';
import TeamForm from '@/components/TeamForm';
import { useAuth } from '@/components/AuthProvider';
import { listTeam, updateTeamMember } from '@/lib/api';
import { canManageTeamMember } from '@/lib/permissions';
import type { TeamMember } from '@/lib/types';

function EditTeamMemberForm() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [member, setMember] = useState<TeamMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTeam()
      .then((members) => setMember(members.find((m) => m._id === params.id) ?? null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="admin-status">Loading…</div>;
  if (!member) return <div className="admin-status">Team member not found.</div>;
  if (!user || !canManageTeamMember(user, member)) {
    return <div className="admin-status">You don&apos;t have access to edit this card.</div>;
  }

  return (
    <TeamForm
      initial={member}
      submitLabel="Save changes"
      onSubmit={async (data) => {
        await updateTeamMember(member._id, data);
        router.push('/team');
      }}
    />
  );
}

export default function EditTeamMemberPage() {
  return (
    <ProtectedShell>
      <div className="admin-page-header">
        <h1>Edit team member</h1>
      </div>
      <EditTeamMemberForm />
    </ProtectedShell>
  );
}
