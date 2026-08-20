'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Paper, PersonProject, TeamMember, TeamMemberInput } from '@/lib/types';
import { ApiError, fetchScholarPublications } from '@/lib/api';
import StringListField from './StringListField';
import ImageUploadField from './ImageUploadField';

function toInput(member?: TeamMember): TeamMemberInput {
  return {
    name: member?.name ?? '',
    role: member?.role ?? '',
    blurb: member?.blurb ?? '',
    affiliation: member?.affiliation ?? 'Mantos Technology Studio',
    email: member?.email ?? '',
    bio: member?.bio ?? '',
    photoUrl: member?.photoUrl ?? '',
    scholarUrl: member?.scholarUrl ?? '',
    expertise: member?.expertise ?? [],
    papers: member?.papers ?? [],
    projects: member?.projects ?? [],
  };
}

export default function TeamForm({
  initial,
  onSubmit,
  submitLabel,
  cancelHref = '/team',
}: {
  initial?: TeamMember;
  onSubmit: (data: TeamMemberInput) => Promise<void>;
  submitLabel: string;
  cancelHref?: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<TeamMemberInput>(() => toInput(initial));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scholarFetching, setScholarFetching] = useState(false);
  const [scholarError, setScholarError] = useState<string | null>(null);
  const [scholarStatus, setScholarStatus] = useState<string | null>(null);

  const field = (key: keyof TeamMemberInput, value: unknown) => setData((d) => ({ ...d, [key]: value }));

  const handleFetchPublications = async () => {
    setScholarError(null);
    setScholarStatus(null);
    setScholarFetching(true);
    try {
      const { papers: fetched } = await fetchScholarPublications(data.scholarUrl);
      const existingTitles = new Set(data.papers.map((p) => p.title.trim().toLowerCase()));
      const newOnes = fetched.filter((p) => p.title.trim() && !existingTitles.has(p.title.trim().toLowerCase()));
      field('papers', [...data.papers, ...newOnes]);
      setScholarStatus(
        newOnes.length > 0
          ? `Added ${newOnes.length} publication${newOnes.length === 1 ? '' : 's'}${
              fetched.length - newOnes.length > 0 ? ` (${fetched.length - newOnes.length} already listed, skipped)` : ''
            }. Review below — you can edit or remove any of them.`
          : fetched.length > 0
            ? 'All fetched publications were already in the list below.'
            : 'No publications found on that profile.'
      );
    } catch (err) {
      setScholarError(err instanceof ApiError ? err.message : 'Could not fetch publications. Please try again.');
    } finally {
      setScholarFetching(false);
    }
  };

  const updatePaper = (i: number, patch: Partial<Paper>) => {
    const next = [...data.papers];
    next[i] = { ...next[i], ...patch };
    field('papers', next);
  };
  const addPaper = () => field('papers', [...data.papers, { year: '', title: '', venue: '' }]);
  const removePaper = (i: number) => field('papers', data.papers.filter((_, idx) => idx !== i));

  const updateProject = (i: number, patch: Partial<PersonProject>) => {
    const next = [...data.projects];
    next[i] = { ...next[i], ...patch };
    field('projects', next);
  };
  const addProject = () => field('projects', [...data.projects, { role: '', title: '', body: '' }]);
  const removeProject = (i: number) => field('projects', data.projects.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {error && <div className="admin-error">{error}</div>}

      <ImageUploadField
        label="Portrait"
        hint="Shown on the team card and the person's profile page. PNG, JPEG, WEBP or GIF, up to 5MB."
        value={data.photoUrl}
        onChange={(url) => field('photoUrl', url)}
        aspectRatio="1 / 1"
      />

      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="name">Name</label>
          <input id="name" required value={data.name} onChange={(e) => field('name', e.target.value)} />
        </div>
        <div className="admin-field">
          <label htmlFor="role">Role</label>
          <input
            id="role"
            required
            placeholder="Principal Geophysicist"
            value={data.role}
            onChange={(e) => field('role', e.target.value)}
          />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="blurb">Card blurb</label>
        <textarea
          id="blurb"
          required
          placeholder="One sentence shown on the team card"
          value={data.blurb}
          onChange={(e) => field('blurb', e.target.value)}
        />
      </div>

      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="affiliation">Affiliation</label>
          <input
            id="affiliation"
            required
            value={data.affiliation}
            onChange={(e) => field('affiliation', e.target.value)}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={data.email}
            onChange={(e) => field('email', e.target.value)}
          />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" required value={data.bio} onChange={(e) => field('bio', e.target.value)} />
      </div>

      <StringListField
        label="Areas of expertise"
        values={data.expertise}
        onChange={(v) => field('expertise', v)}
        placeholder="Full-waveform inversion"
      />

      <div className="admin-field">
        <label htmlFor="scholarUrl">Google Scholar profile link</label>
        <div className="admin-repeat-row" style={{ border: 'none', padding: 0 }}>
          <div className="admin-field" style={{ margin: 0 }}>
            <input
              id="scholarUrl"
              type="url"
              placeholder="https://scholar.google.com/citations?user=..."
              value={data.scholarUrl}
              onChange={(e) => field('scholarUrl', e.target.value)}
            />
          </div>
          <button
            type="button"
            className="admin-btn"
            disabled={!data.scholarUrl || scholarFetching}
            onClick={handleFetchPublications}
          >
            {scholarFetching ? 'Fetching…' : 'Fetch publications'}
          </button>
        </div>
        <span className="admin-hint">
          Best-effort: Google Scholar blocks automated requests, so this can fail or be rate-limited. Fetched
          publications are added to the list below, where you can edit or remove them before saving.
        </span>
        {scholarError && <div className="admin-error">{scholarError}</div>}
        {scholarStatus && !scholarError && <span className="admin-hint">{scholarStatus}</span>}
      </div>

      <fieldset className="admin-fieldset">
        <legend>Published papers</legend>
        <div className="admin-repeat-list">
          {data.papers.map((p, i) => (
            <div className="admin-repeat-row" key={i}>
              <div className="admin-field" style={{ maxWidth: 100 }}>
                <label>Year</label>
                <input value={p.year} onChange={(e) => updatePaper(i, { year: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Title</label>
                <input value={p.title} onChange={(e) => updatePaper(i, { title: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Venue</label>
                <input value={p.venue} onChange={(e) => updatePaper(i, { venue: e.target.value })} />
              </div>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => removePaper(i)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="admin-btn" onClick={addPaper}>
          + Add paper
        </button>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Project blurbs (shown on this person&apos;s page)</legend>
        <div className="admin-repeat-list">
          {data.projects.map((p, i) => (
            <div className="admin-repeat-row" key={i}>
              <div className="admin-field" style={{ maxWidth: 140 }}>
                <label>Their role</label>
                <input value={p.role} onChange={(e) => updateProject(i, { role: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Project title</label>
                <input value={p.title} onChange={(e) => updateProject(i, { title: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Description</label>
                <textarea value={p.body} onChange={(e) => updateProject(i, { body: e.target.value })} />
              </div>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => removeProject(i)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <span className="admin-hint">
          Matching the exact project title links this card to the real project page automatically.
        </span>
        <button type="button" className="admin-btn" onClick={addProject}>
          + Add project blurb
        </button>
      </fieldset>

      <div className="admin-form-actions">
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="admin-btn" onClick={() => router.push(cancelHref)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
