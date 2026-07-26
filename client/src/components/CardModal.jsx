import { useState } from "react";

export default function CardModal({ card, columns, onSave, onMove, onDelete, onClose }) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || "");
  const [label, setLabel] = useState(card.label || "");
  const [dueDate, setDueDate] = useState(card.dueDate || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSave() {
    if (!title.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({ title: title.trim(), description, label, dueDate: dueDate || null });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(e) {
    const columnId = e.target.value;
    if (!columnId || columnId === card.columnId) return;
    await onMove(columnId);
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <input
          type="text"
          className="modal-title-input"
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div>
          <span className="field-label">Description</span>
          <textarea
            placeholder="Détails de la tâche…"
            value={description}
            maxLength={2000}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="modal-row">
          <div>
            <span className="field-label">Label</span>
            <input
              type="text"
              placeholder="Urgent, Bug…"
              value={label}
              maxLength={40}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div>
            <span className="field-label">Échéance</span>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        <div>
          <span className="field-label">Déplacer vers</span>
          <select value={card.columnId} onChange={handleMove}>
            {columns.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        {error && <p style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{error}</p>}

        <div className="modal-actions">
          <button className="btn btn-secondary btn-sm" onClick={onDelete}>
            Supprimer
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>
              Fermer
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={!title.trim() || saving}>
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
