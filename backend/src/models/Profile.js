const mongoose = require('mongoose');

// 1-to-1 Relationship: Each User has exactly one Profile
const profileSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true,
      unique: true // Ensures 1-to-1 relationship
    },
    bio: { type: String, default: '', maxlength: 500 },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    company: { type: String, default: '' },
    website: { type: String, default: '' },
    socialLinks: {
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      github: { type: String, default: '' },
    },
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      darkMode: { type: Boolean, default: false },
      language: { type: String, default: 'en' },
    },
  },
  { timestamps: true }
);

profileSchema.index({ user: 1 }, { unique: true });

module.exports = mongoose.model('Profile', profileSchema);
