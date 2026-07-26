import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Column from "./components/Column";
import AddColumn from "./components/AddColumn";
import CardModal from "./components/CardModal";
import {
  getBoard,
  createColumn,
  renameColumn,
  deleteColumn,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
} from "./api";

export default function App() {
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [draggedCard, setDraggedCard] = useState(null);
  const [openCard, setOpenCard] = useState(null);

  const loadBoard = useCallback(async () => {
    try {
      setError(null);
      const data = await getBoard();
      setColumns(data.columns);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  function handleDragStart(e, card) {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragEnd() {
    setDraggedCard(null);
  }

  async function handleDropCard(cardId, columnId, position) {
    setDraggedCard(null);
    try {
      const data = await moveCard(cardId, columnId, position);
      setColumns(data.columns);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddColumn(name) {
    const data = await createColumn(name);
    setColumns(data.columns);
  }

  async function handleRenameColumn(id, name) {
    const data = await renameColumn(id, name);
    setColumns(data.columns);
  }

  async function handleDeleteColumn(column) {
    const hasCards = column.cards.length > 0;
    const msg = hasCards
      ? `Supprimer la colonne "${column.name}" et ses ${column.cards.length} carte(s) ?`
      : `Supprimer la colonne "${column.name}" ?`;
    if (!confirm(msg)) return;
    const data = await deleteColumn(column.id);
    setColumns(data.columns);
  }

  async function handleAddCard(columnId, title) {
    const data = await createCard({ columnId, title });
    setColumns(data.columns);
  }

  function handleOpenCard(card) {
    setOpenCard(card);
  }

  async function handleSaveCard(payload) {
    const data = await updateCard(openCard.id, payload);
    setColumns(data.columns);
  }

  async function handleMoveCardFromModal(columnId) {
    const data = await moveCard(openCard.id, columnId, 0);
    setColumns(data.columns);
  }

  async function handleDeleteCard() {
    if (!confirm("Supprimer cette carte ?")) return;
    const data = await deleteCard(openCard.id);
    setColumns(data.columns);
    setOpenCard(null);
  }

  return (
    <>
      <Navbar />
      <main className="page">
        <section className="hero">
          <p className="hero-eyebrow">Organisation</p>
          <h1>Votre tableau, vos règles.</h1>
          <p className="sub">Glissez les cartes d'une colonne à l'autre pour suivre votre avancement.</p>
        </section>

        <div className="section">
          {loading && <p className="state-msg">Chargement du tableau…</p>}

          {!loading && error && (
            <p className="state-msg">
              Impossible de contacter l'API ({error}). Le serveur Node est-il lancé sur le
              port 5000 ?
            </p>
          )}

          {!loading && !error && (
            <div className="board-scroll">
              <div className="board">
                {columns.map((column) => (
                  <Column
                    key={column.id}
                    column={column}
                    draggedCard={draggedCard}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDropCard={handleDropCard}
                    onOpenCard={handleOpenCard}
                    onAddCard={handleAddCard}
                    onRenameColumn={handleRenameColumn}
                    onDeleteColumn={handleDeleteColumn}
                  />
                ))}
                <AddColumn onAdd={handleAddColumn} />
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />

      {openCard && (
        <CardModal
          card={openCard}
          columns={columns}
          onSave={handleSaveCard}
          onMove={handleMoveCardFromModal}
          onDelete={handleDeleteCard}
          onClose={() => setOpenCard(null)}
        />
      )}
    </>
  );
}
