import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data", "board.json");
const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors());
app.use(express.json());

async function readBoard() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { columns: [], cards: [] };
  }
}

async function writeBoard(board) {
  await fs.writeFile(DATA_FILE, JSON.stringify(board, null, 2), "utf-8");
}

// Réaffecte les positions 0..n-1 des cartes d'une colonne, en conservant
// leur ordre relatif actuel.
function renumberColumn(cards, columnId) {
  const inColumn = cards
    .filter((c) => c.columnId === columnId)
    .sort((a, b) => a.position - b.position);
  inColumn.forEach((card, i) => {
    card.position = i;
  });
}

function serializeBoard(board) {
  const columns = board.columns
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((col) => ({
      ...col,
      cards: board.cards
        .filter((c) => c.columnId === col.id)
        .sort((a, b) => a.position - b.position),
    }));
  return { columns };
}

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/board", async (req, res) => {
  const board = await readBoard();
  res.json(serializeBoard(board));
});

// ---------- Colonnes ----------

app.post("/api/columns", async (req, res) => {
  const name = (req.body?.name || "").toString().trim().slice(0, 60);
  if (!name) return res.status(400).json({ error: "Le nom de la colonne est requis." });

  const board = await readBoard();
  const maxPos = board.columns.reduce((m, c) => Math.max(m, c.position), -1);
  const column = { id: crypto.randomUUID(), name, position: maxPos + 1 };
  board.columns.push(column);
  await writeBoard(board);
  res.status(201).json(serializeBoard(board));
});

app.put("/api/columns/:id", async (req, res) => {
  const name = (req.body?.name || "").toString().trim().slice(0, 60);
  if (!name) return res.status(400).json({ error: "Le nom de la colonne est requis." });

  const board = await readBoard();
  const column = board.columns.find((c) => c.id === req.params.id);
  if (!column) return res.status(404).json({ error: "Colonne introuvable." });

  column.name = name;
  await writeBoard(board);
  res.json(serializeBoard(board));
});

app.delete("/api/columns/:id", async (req, res) => {
  const board = await readBoard();
  const exists = board.columns.some((c) => c.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Colonne introuvable." });

  board.columns = board.columns.filter((c) => c.id !== req.params.id);
  board.cards = board.cards.filter((c) => c.columnId !== req.params.id);
  // Renumérote les colonnes restantes pour combler le trou.
  board.columns
    .sort((a, b) => a.position - b.position)
    .forEach((col, i) => {
      col.position = i;
    });

  await writeBoard(board);
  res.json(serializeBoard(board));
});

app.put("/api/columns-order", async (req, res) => {
  const orderedIds = req.body?.orderedIds;
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: "orderedIds doit être un tableau." });
  }

  const board = await readBoard();
  const idsSet = new Set(board.columns.map((c) => c.id));
  if (orderedIds.length !== board.columns.length || !orderedIds.every((id) => idsSet.has(id))) {
    return res.status(400).json({ error: "La liste ne correspond pas aux colonnes existantes." });
  }

  orderedIds.forEach((id, i) => {
    const col = board.columns.find((c) => c.id === id);
    col.position = i;
  });

  await writeBoard(board);
  res.json(serializeBoard(board));
});

// ---------- Cartes ----------

function validateCardFields(body, { partial = false } = {}) {
  const errors = [];
  const clean = {};

  if (body.title !== undefined || !partial) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      errors.push("Le titre est requis.");
    } else {
      clean.title = body.title.trim().slice(0, 200);
    }
  }

  if (body.description !== undefined) {
    clean.description = typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "";
  }

  if (body.label !== undefined) {
    clean.label = typeof body.label === "string" ? body.label.trim().slice(0, 40) : "";
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === "") {
      clean.dueDate = null;
    } else {
      const d = new Date(body.dueDate);
      if (Number.isNaN(d.getTime())) {
        errors.push("Date d'échéance invalide.");
      } else {
        clean.dueDate = d.toISOString().slice(0, 10);
      }
    }
  }

  return { errors, clean };
}

app.post("/api/cards", async (req, res) => {
  const { columnId } = req.body || {};
  const { errors, clean } = validateCardFields(req.body || {});

  const board = await readBoard();
  const column = board.columns.find((c) => c.id === columnId);
  if (!column) errors.push("Colonne invalide.");
  if (errors.length > 0) return res.status(400).json({ errors });

  const position = board.cards.filter((c) => c.columnId === columnId).length;
  const now = new Date().toISOString();
  const card = {
    id: crypto.randomUUID(),
    columnId,
    title: clean.title,
    description: clean.description || "",
    label: clean.label || "",
    dueDate: clean.dueDate ?? null,
    position,
    createdAt: now,
    updatedAt: now,
  };

  board.cards.push(card);
  await writeBoard(board);
  res.status(201).json(serializeBoard(board));
});

app.put("/api/cards/:id", async (req, res) => {
  const { errors, clean } = validateCardFields(req.body || {}, { partial: true });
  if (errors.length > 0) return res.status(400).json({ errors });

  const board = await readBoard();
  const card = board.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: "Carte introuvable." });

  Object.assign(card, clean, { updatedAt: new Date().toISOString() });
  await writeBoard(board);
  res.json(serializeBoard(board));
});

app.delete("/api/cards/:id", async (req, res) => {
  const board = await readBoard();
  const card = board.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: "Carte introuvable." });

  board.cards = board.cards.filter((c) => c.id !== req.params.id);
  renumberColumn(board.cards, card.columnId);
  await writeBoard(board);
  res.json(serializeBoard(board));
});

// Déplace une carte vers une colonne (et une position) donnée — utilisé
// par le drag-and-drop et par le menu "Déplacer vers".
app.put("/api/cards/:id/move", async (req, res) => {
  const { columnId, position } = req.body || {};
  const board = await readBoard();

  const card = board.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: "Carte introuvable." });

  const targetColumn = board.columns.find((c) => c.id === columnId);
  if (!targetColumn) return res.status(400).json({ error: "Colonne cible invalide." });

  const sourceColumnId = card.columnId;
  const destCount = board.cards.filter(
    (c) => c.columnId === columnId && c.id !== card.id
  ).length;
  const targetPosition = Math.max(0, Math.min(Number(position) || 0, destCount));

  // On retire la carte de sa colonne d'origine, on renumérote, puis on
  // l'insère à la position voulue dans la colonne cible.
  card.columnId = columnId;
  card.updatedAt = new Date().toISOString();

  const destCards = board.cards
    .filter((c) => c.columnId === columnId && c.id !== card.id)
    .sort((a, b) => a.position - b.position);
  destCards.splice(targetPosition, 0, card);
  destCards.forEach((c, i) => {
    c.position = i;
  });

  if (sourceColumnId !== columnId) {
    renumberColumn(board.cards, sourceColumnId);
  }

  await writeBoard(board);
  res.json(serializeBoard(board));
});

app.listen(PORT, () => {
  console.log(`API du tableau Kanban disponible sur http://localhost:${PORT}`);
});
