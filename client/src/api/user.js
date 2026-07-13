/**
 * Fetch a user profile by username
 * @param {string} username Username to retrieve profile for
 * @returns {Promise<Object>} Response JSON
 */
export const getUserProfile = async (username) => {
  const response = await fetch(`/api/users/profile/${username}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch user profile");
  }
  return data;
};

/**
 * Update the authenticated user's profile
 * @param {string} token JWT Auth token
 * @param {Object} profileData { displayName, bio, avatar, coverImage, location, website }
 * @returns {Promise<Object>} Response JSON
 */
export const updateUserProfile = async (token, profileData) => {
  const response = await fetch("/api/users/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to update profile");
  }
  return data;
};

/**
 * Upload an image file to the server (Cloudinary)
 * @param {string} token JWT Auth token
 * @param {File} file File object to upload
 * @returns {Promise<Object>} Response JSON with image URL
 */
export const uploadImage = async (token, file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/users/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      // Note: Do NOT set Content-Type header when sending FormData
      // The browser will automatically set the correct Content-Type along with the boundary
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to upload image");
  }
  return data;
};

/**
 * Follow or unfollow a user
 * @param {string} token JWT Auth token
 * @param {string} userId User ID to follow/unfollow
 * @returns {Promise<Object>} Response JSON
 */
export const followUser = async (token, userId) => {
  const response = await fetch(`/api/users/${userId}/follow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to toggle follow");
  }
  return data;
};

/**
 * Get list of suggested users to follow
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getSuggestedUsers = async (token) => {
  const response = await fetch("/api/users/suggested", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch suggestions");
  }
  return data;
};

/**
 * Search for users by username or display name
 * @param {string} token JWT Auth token
 * @param {string} query Search query string
 * @returns {Promise<Object>} Response JSON
 */
export const searchUsers = async (token, query) => {
  const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to search users");
  }
  return data;
};
