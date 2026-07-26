import { labelColor, isOverdue, formatDueDate } from "../utils";

export default function KanbanCard({ card, onOpen, onDragStart, onDragEnd, dragging }) {
  const overdue = isOverdue(card.dueDate);
  const color = card.label ? labelColor(card.label) : null;

  return (
    <div
      className={`kanban-card${dragging ? " dragging" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, card)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(card)}
    >
      <div className="kanban-card-title">{card.title}</div>
      {card.description && <div className="kanban-card-desc">{card.description}</div>}
      {(card.label || card.dueDate) && (
        <div className="kanban-card-meta">
          {card.label ? (
            <span className="label-pill" style={{ background: color.bg, color: color.text }}>
              {card.label}
            </span>
          ) : (
            <span />
          )}
          {card.dueDate && (
            <span className={`due-badge${overdue ? " overdue" : ""}`}>
              {formatDueDate(card.dueDate)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
