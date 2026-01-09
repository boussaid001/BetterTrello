const mongoose = require('mongoose');

const labelSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Label name is required'], trim: true },
    color: { type: String, required: [true, 'Label color is required'] },
    board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
  },
  { timestamps: true }
);

labelSchema.index({ board: 1 });

module.exports = mongoose.model('Label', labelSchema);
