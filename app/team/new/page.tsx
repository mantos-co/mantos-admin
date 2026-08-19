'use client';

import { useRouter } from 'next/navigation';
import ProtectedShell from '@/components/ProtectedShell';
import TeamForm from '@/components/TeamForm';
import { createTeamMember } from '@/lib/api';

function NewTeamMemberForm() {
  const router = useRouter();
  return (
    <TeamForm
      submitLabel="Create card"
      onSubmit={async (data) => {
        await createTeamMember(data);
        router.push('/team');
      }}
    />
  );
}

export default function NewTeamMemberPage() {
  return (
    <ProtectedShell role="superadmin">
      <div className="admin-page-header">
        <h1>New team member</h1>
      </div>
      <NewTeamMemberForm />
    </ProtectedShell>
  );
}
