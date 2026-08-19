'use client';

export default function StringListField({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  const update = (i: number, val: string) => {
    const next = [...values];
    next[i] = val;
    onChange(next);
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));
  const add = () => onChange([...values, '']);

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-repeat-list">
        {values.map((v, i) => (
          <div className="admin-repeat-row" key={i}>
            <div className="admin-field" style={{ margin: 0 }}>
              <input value={v} placeholder={placeholder} onChange={(e) => update(i, e.target.value)} />
            </div>
            <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(i)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="admin-btn" onClick={add}>
        + Add
      </button>
    </div>
  );
}
