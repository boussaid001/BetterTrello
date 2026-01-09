const mongoose = require('mongoose');
const { DEFAULT_BOARD_COLOR } = require('../utils/constants');

const boardSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Board name is required'], trim: true },
    description: { type: String, default: '' },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    backgroundColor: { type: String, default: DEFAULT_BOARD_COLOR },
  },
  { timestamps: true }
);

boardSchema.index({ workspace: 1 });

module.exports = mongoose.model('Board', boardSchema);
