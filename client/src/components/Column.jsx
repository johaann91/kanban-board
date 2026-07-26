import { useState } from "react";
import KanbanCard from "./KanbanCard";

export default function Column({
  column,
  draggedCard,
  onDragStart,
  onDragEnd,
  onDropCard,
  onOpenCard,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
}) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(column.name);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleRename() {
    const trimmed = name.trim();
    setRenaming(false);
    if (!trimmed || trimmed === column.name) {
      setName(column.name);
      return;
    }
    await onRenameColumn(column.id, trimmed);
  }

  async function handleAddCard(e) {
    e.preventDefault();
    if (!newTitle.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAddCard(column.id, newTitle.trim());
      setNewTitle("");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    if (draggedCard) {
      const position = column.cards.length;
      onDropCard(draggedCard.id, column.id, position);
    }
  }

  return (
    <div
      className={`column${dragOver ? " drag-over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="column-header">
        {renaming ? (
          <input
            className="column-title"
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === "Enter" && handleRename()}
          />
        ) : (
          <span className="column-title" onClick={() => setRenaming(true)}>
            {column.name}
            <span className="column-count">{column.cards.length}</span>
          </span>
        )}
        <button className="icon-btn danger" onClick={() => onDeleteColumn(column)} aria-label="Supprimer la colonne">
          ✕
        </button>
      </div>

      <div className="column-cards">
        {column.cards.map((card) => (
          <KanbanCard
            key={card.id}
            card={card}
            dragging={draggedCard?.id === card.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onOpen={onOpenCard}
          />
        ))}
      </div>

      {adding ? (
        <form className="inline-card-form" onSubmit={handleAddCard}>
          <textarea
            placeholder="Titre de la carte…"
            value={newTitle}
            autoFocus
            maxLength={200}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleAddCard(e);
              }
            }}
          />
          <div className="inline-card-form-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setAdding(false);
                setNewTitle("");
              }}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!newTitle.trim() || submitting}>
              Ajouter
            </button>
          </div>
        </form>
      ) : (
        <button className="add-card-btn" onClick={() => setAdding(true)}>
          + Ajouter une carte
        </button>
      )}
    </div>
  );
}
