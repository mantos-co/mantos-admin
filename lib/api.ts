import type {
  AdminAccount,
  AuthUser,
  Paper,
  Project,
  ProjectInput,
  Role,
  TeamMember,
  TeamMemberInput,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (res.status === 204) return undefined as T;

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json() : undefined;

  if (!res.ok) {
    throw new ApiError(payload?.error || `Request failed (${res.status})`, res.status);
  }
  return payload as T;
}

// Auth
export const login = (email: string, password: string) =>
  request<AuthUser>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const logout = () => request<void>('/api/auth/logout', { method: 'POST' });

export const me = () => request<AuthUser>('/api/auth/me');

// Team
export const listTeam = () => request<TeamMember[]>('/api/team');

export const createTeamMember = (data: TeamMemberInput) =>
  request<TeamMember>('/api/team', { method: 'POST', body: JSON.stringify(data) });

export const updateTeamMember = (id: string, data: Partial<TeamMemberInput>) =>
  request<TeamMember>(`/api/team/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteTeamMember = (id: string) => request<void>(`/api/team/${id}`, { method: 'DELETE' });

export const fetchScholarPublications = (url: string) =>
  request<{ papers: Paper[] }>('/api/scholar/fetch', { method: 'POST', body: JSON.stringify({ url }) });

// Uploads
export async function uploadImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch(`${API_URL}/api/uploads`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json() : undefined;
  if (!res.ok) {
    throw new ApiError(payload?.error || `Upload failed (${res.status})`, res.status);
  }
  return payload as { url: string };
}

// Projects
export const listProjects = () => request<Project[]>('/api/projects');

export const createProject = (data: ProjectInput) =>
  request<Project>('/api/projects', { method: 'POST', body: JSON.stringify(data) });

export const updateProject = (id: string, data: Partial<ProjectInput>) =>
  request<Project>(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteProject = (id: string) => request<void>(`/api/projects/${id}`, { method: 'DELETE' });

// Users (login accounts) — superadmin only
export const listUsers = () => request<AdminAccount[]>('/api/users');

export const createUser = (data: { email: string; password: string; role: Role; teamMemberId: string | null }) =>
  request<AdminAccount>('/api/users', { method: 'POST', body: JSON.stringify(data) });

export const updateUser = (
  id: string,
  data: { password?: string; role?: Role; teamMemberId?: string | null }
) => request<AdminAccount>(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

export const deleteUser = (id: string) => request<void>(`/api/users/${id}`, { method: 'DELETE' });
