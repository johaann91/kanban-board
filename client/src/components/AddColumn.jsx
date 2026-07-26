import { useState } from "react";

export default function AddColumn({ onAdd }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAdd(name.trim());
      setName("");
      setAdding(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (!adding) {
    return (
      <div className="add-column">
        <button className="add-column-btn" onClick={() => setAdding(true)}>
          + Ajouter une colonne
        </button>
      </div>
    );
  }

  return (
    <div className="add-column">
      <form className="inline-card-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nom de la colonne"
          value={name}
          autoFocus
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "8px 10px" }}
        />
        <div className="inline-card-form-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAdding(false)}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={!name.trim() || submitting}>
            Ajouter
          </button>
        </div>
      </form>
    </div>
  );
}
