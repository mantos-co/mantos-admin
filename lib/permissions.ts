import type { AuthUser, Project, TeamMember } from './types';

export function canManageProject(user: AuthUser, project: Project): boolean {
  if (user.role === 'superadmin') return true;
  return project.credits.some((c) => c._id === user.teamMember?._id);
}

export function canManageTeamMember(user: AuthUser, member: TeamMember): boolean {
  if (user.role === 'superadmin') return true;
  return member._id === user.teamMember?._id;
}
