const Profile = require('../models/Profile');
const { ERROR_CODES, HTTP_STATUS } = require('../utils/constants');
const { AppError } = require('../utils/helpers');

const getByUserId = async (userId) => {
  let profile = await Profile.findOne({ user: userId });
  if (!profile) {
    // Create default profile if doesn't exist
    profile = await Profile.create({ user: userId });
  }
  return profile;
};

const update = async (userId, data) => {
  let profile = await Profile.findOne({ user: userId });
  if (!profile) {
    profile = await Profile.create({ user: userId, ...data });
  } else {
    Object.assign(profile, data);
    await profile.save();
  }
  return profile;
};

const updatePreferences = async (userId, preferences) => {
  const profile = await getByUserId(userId);
  profile.preferences = { ...profile.preferences, ...preferences };
  await profile.save();
  return profile;
};

module.exports = { getByUserId, update, updatePreferences };
