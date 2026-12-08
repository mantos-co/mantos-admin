export interface TeamMemberSummary {
  _id: string;
  slug: string;
  name: string;
  role: string;
}

export interface Paper {
  year: string;
  title: string;
  venue: string;
}

export interface PersonProject {
  role: string;
  title: string;
  body: string;
}

export interface TeamMember {
  _id: string;
  slug: string;
  name: string;
  role: string;
  blurb: string;
  affiliation: string;
  email: string;
  bio: string;
  photoUrl: string;
  scholarUrl: string;
  expertise: string[];
  papers: Paper[];
  projects: PersonProject[];
}

export interface ProjectSection {
  label: string;
  body: string;
}

export interface ProjectResult {
  value: string;
  label: string;
}

export type ProjectCategory = 'product' | 'research' | 'service';

export interface Project {
  _id: string;
  slug: string;
  image: string;
  imageUrl: string;
  domain: string;
  category: ProjectCategory;
  year: string;
  title: string;
  body: string;
  client: string;
  duration: string;
  scale: string;
  summary: string;
  sections: ProjectSection[];
  stack: string[];
  results: ProjectResult[];
  gallery: string[];
  credits: TeamMemberSummary[];
}

export type Role = 'superadmin' | 'team_member';

export interface AuthUser {
  _id: string;
  email: string;
  role: Role;
  teamMember: TeamMemberSummary | null;
}

export interface AdminAccount {
  _id: string;
  email: string;
  role: Role;
  teamMember: TeamMemberSummary | null;
}

export type ProjectInput = Omit<Project, '_id' | 'slug' | 'credits'> & { credits: string[] };
export type TeamMemberInput = Omit<TeamMember, '_id' | 'slug'>;
