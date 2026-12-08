'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Project, ProjectInput, ProjectResult, ProjectSection, TeamMemberSummary } from '@/lib/types';
import { ApiError } from '@/lib/api';
import StringListField from './StringListField';
import ImageUploadField from './ImageUploadField';

const emptySections: ProjectSection[] = [
  { label: 'Problem', body: '' },
  { label: 'Approach', body: '' },
  { label: 'Outcome', body: '' },
];

const emptyResults: ProjectResult[] = [];

function toInput(project?: Project): ProjectInput {
  return {
    image: project?.image ?? '',
    imageUrl: project?.imageUrl ?? '',
    domain: project?.domain ?? '',
    category: project?.category ?? 'research',
    year: project?.year ?? '',
    title: project?.title ?? '',
    body: project?.body ?? '',
    client: project?.client ?? '',
    duration: project?.duration ?? '',
    scale: project?.scale ?? '',
    summary: project?.summary ?? '',
    sections: project?.sections?.length ? project.sections : emptySections,
    stack: project?.stack ?? [],
    results: project?.results ?? emptyResults,
    gallery: project?.gallery ?? [],
    credits: project?.credits?.map((c) => c._id) ?? [],
  };
}

export default function ProjectForm({
  initial,
  teamOptions,
  onSubmit,
  submitLabel,
}: {
  initial?: Project;
  teamOptions: TeamMemberSummary[];
  onSubmit: (data: ProjectInput) => Promise<void>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<ProjectInput>(() => toInput(initial));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const field = (key: keyof ProjectInput, value: unknown) => setData((d) => ({ ...d, [key]: value }));

  const updateSection = (i: number, patch: Partial<ProjectSection>) => {
    const next = [...data.sections];
    next[i] = { ...next[i], ...patch };
    field('sections', next);
  };
  const addSection = () => field('sections', [...data.sections, { label: '', body: '' }]);
  const removeSection = (i: number) => field('sections', data.sections.filter((_, idx) => idx !== i));

  const updateResult = (i: number, patch: Partial<ProjectResult>) => {
    const next = [...data.results];
    next[i] = { ...next[i], ...patch };
    field('results', next);
  };
  const addResult = () => field('results', [...data.results, { value: '', label: '' }]);
  const removeResult = (i: number) => field('results', data.results.filter((_, idx) => idx !== i));

  const toggleCredit = (id: string) => {
    const has = data.credits.includes(id);
    field('credits', has ? data.credits.filter((c) => c !== id) : [...data.credits, id]);
  };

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

      <div className="admin-field">
        <label htmlFor="title">Title</label>
        <input id="title" required value={data.title} onChange={(e) => field('title', e.target.value)} />
      </div>

      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="domain">Domain</label>
          <input
            id="domain"
            required
            placeholder="Seismic, AI, Geophysics…"
            value={data.domain}
            onChange={(e) => field('domain', e.target.value)}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="category">Category</label>
          <select id="category" value={data.category} onChange={(e) => field('category', e.target.value)}>
            <option value="product">Product</option>
            <option value="research">Research</option>
            <option value="service">Service</option>
          </select>
        </div>
        <div className="admin-field">
          <label htmlFor="year">Year</label>
          <input id="year" required value={data.year} onChange={(e) => field('year', e.target.value)} />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="body">Card summary</label>
        <textarea
          id="body"
          required
          placeholder="One or two sentences shown on the project card"
          value={data.body}
          onChange={(e) => field('body', e.target.value)}
        />
      </div>

      <div className="admin-field">
        <label htmlFor="summary">Detail page intro</label>
        <textarea
          id="summary"
          required
          placeholder="Longer summary shown at the top of the project page"
          value={data.summary}
          onChange={(e) => field('summary', e.target.value)}
        />
      </div>

      <ImageUploadField
        label="Hero image"
        hint="Shown at the top of the project page and on the project card. PNG, JPEG, WEBP or GIF, up to 5MB."
        value={data.imageUrl}
        onChange={(url) => field('imageUrl', url)}
      />

      <div className="admin-field">
        <label htmlFor="image">Hero image caption</label>
        <input
          id="image"
          required
          placeholder="e.g. project image — velocity model"
          value={data.image}
          onChange={(e) => field('image', e.target.value)}
        />
        <span className="admin-hint">
          Alt text / caption. Shown as placeholder text if no hero image is uploaded above.
        </span>
      </div>

      <div className="admin-field-row">
        <div className="admin-field">
          <label htmlFor="client">Client</label>
          <input id="client" required value={data.client} onChange={(e) => field('client', e.target.value)} />
        </div>
        <div className="admin-field">
          <label htmlFor="duration">Duration</label>
          <input
            id="duration"
            required
            value={data.duration}
            onChange={(e) => field('duration', e.target.value)}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="scale">Scale</label>
          <input id="scale" required value={data.scale} onChange={(e) => field('scale', e.target.value)} />
        </div>
      </div>

      <fieldset className="admin-fieldset">
        <legend>Sections (Problem / Approach / Outcome)</legend>
        <div className="admin-repeat-list">
          {data.sections.map((s, i) => (
            <div className="admin-repeat-row" key={i}>
              <div className="admin-field" style={{ maxWidth: 160 }}>
                <label>Label</label>
                <input value={s.label} onChange={(e) => updateSection(i, { label: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Body</label>
                <textarea value={s.body} onChange={(e) => updateSection(i, { body: e.target.value })} />
              </div>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => removeSection(i)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="admin-btn" onClick={addSection}>
          + Add section
        </button>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Results</legend>
        <div className="admin-repeat-list">
          {data.results.map((r, i) => (
            <div className="admin-repeat-row" key={i}>
              <div className="admin-field" style={{ maxWidth: 160 }}>
                <label>Value</label>
                <input placeholder="600×" value={r.value} onChange={(e) => updateResult(i, { value: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Label</label>
                <input
                  placeholder="faster forward solves"
                  value={r.label}
                  onChange={(e) => updateResult(i, { label: e.target.value })}
                />
              </div>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => removeResult(i)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="admin-btn" onClick={addResult}>
          + Add result
        </button>
      </fieldset>

      <StringListField label="Stack / methods tags" values={data.stack} onChange={(v) => field('stack', v)} placeholder="Python / CUDA" />
      <StringListField
        label="Gallery figure captions"
        values={data.gallery}
        onChange={(v) => field('gallery', v)}
        placeholder="figure — inverted velocity section"
      />

      <div className="admin-field">
        <label>Credited team members</label>
        <div className="admin-checkbox-grid">
          {teamOptions.map((m) => (
            <label key={m._id} className={`admin-checkbox-chip ${data.credits.includes(m._id) ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={data.credits.includes(m._id)}
                onChange={() => toggleCredit(m._id)}
                style={{ display: 'none' }}
              />
              {m.name} · {m.role}
            </label>
          ))}
        </div>
        <span className="admin-hint">
          If you&apos;re a team member (not superadmin), you&apos;ll be added automatically when you create a project.
        </span>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="admin-btn" onClick={() => router.push('/projects')}>
          Cancel
        </button>
      </div>
    </form>
  );
}
