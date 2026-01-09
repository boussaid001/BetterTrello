const axios = require('axios');
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

const getBoardContext = async (boardId) => {
  const board = await Board.findById(boardId).populate('workspace');
  if (!board) throw new Error('Board not found');

  const lists = await List.find({ board: boardId }).sort('position');
  const listsWithCards = await Promise.all(
    lists.map(async (list) => {
      const cards = await Card.find({ list: list._id })
        .populate('labels', 'name color')
        .populate('assignees', 'name')
        .sort('position');
      return {
        name: list.name,
        cards: cards.map((c) => ({
          title: c.title,
          description: c.description || '',
          labels: c.labels?.map((l) => l.name) || [],
          assignees: c.assignees?.map((a) => a.name) || [],
        })),
      };
    })
  );

  return {
    boardName: board.name,
    boardDescription: board.description || '',
    workspace: board.workspace?.name || '',
    lists: listsWithCards,
  };
};

const buildPrompt = (context, userMessage) => {
  const listsInfo = context.lists
    .map((list) => {
      const cardsInfo = list.cards.length > 0
        ? list.cards.map((c) => `  - "${c.title}"${c.description ? `: ${c.description}` : ''}${c.labels.length ? ` [${c.labels.join(', ')}]` : ''}${c.assignees.length ? ` (assigned to: ${c.assignees.join(', ')})` : ''}`).join('\n')
        : '  (no cards)';
      return `${list.name} (${list.cards.length} cards):\n${cardsInfo}`;
    })
    .join('\n\n');

  return `You are a helpful project management assistant for a Kanban board.

Board: "${context.boardName}"
${context.boardDescription ? `Description: ${context.boardDescription}` : ''}
Workspace: ${context.workspace}

Current board state:
${listsInfo}

User question: ${userMessage}

Provide a helpful, concise response about this board. You can suggest task prioritization, identify blockers, summarize progress, or answer questions about the board's content.`;
};

exports.getBoardContext = getBoardContext;
exports.buildPrompt = buildPrompt;

exports.chatStream = async (boardId, message, res) => {
  const context = await getBoardContext(boardId);
  const prompt = buildPrompt(context, message);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: true,
    }, {
      responseType: 'stream',
      timeout: 120000,
    });

    response.data.on('data', (chunk) => {
      const lines = chunk.toString().split('\n').filter(line => line.trim());
      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            res.write(`data: ${JSON.stringify({ token: json.response })}\n\n`);
          }
          if (json.done) {
            res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    });

    response.data.on('end', () => {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    });

    response.data.on('error', (err) => {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    });

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      res.write(`data: ${JSON.stringify({ error: 'AI service is not available. Make sure Ollama is running.' })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to get AI response' })}\n\n`);
    }
    res.end();
  }
};
