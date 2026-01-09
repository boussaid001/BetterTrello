const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Card title is required'], trim: true },
    description: { type: String, default: '' },
    list: { type: mongoose.Schema.Types.ObjectId, ref: 'List', required: true },
    position: { type: Number, required: true, default: 0 },
    assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    labels: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Label' }],
    dueDate: { type: Date },
  },
  { timestamps: true }
);

cardSchema.index({ list: 1, position: 1 });

module.exports = mongoose.model('Card', cardSchema);
