/**
 * Create a new post
 * @param {string} token JWT Auth token
 * @param {Object} postData { content, image }
 * @returns {Promise<Object>} Response JSON
 */
export const createPost = async (token, postData) => {
  const response = await fetch("/api/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(postData),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to create post");
  }
  return data;
};

/**
 * Fetch all posts for global feed
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getPosts = async (token) => {
  const response = await fetch("/api/posts", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch posts");
  }
  return data;
};

/**
 * Fetch posts for a specific user by username
 * @param {string} username Username to retrieve posts for
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getUserPosts = async (username, token) => {
  const response = await fetch(`/api/posts/user/${username}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch user posts");
  }
  return data;
};

/**
 * Toggle like/unlike on a post
 * @param {string} token JWT Auth token
 * @param {string} postId ID of the post
 * @returns {Promise<Object>} Response JSON
 */
export const likePost = async (token, postId) => {
  const response = await fetch(`/api/posts/${postId}/like`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to like post");
  }
  return data;
};

/**
 * Add a comment to a post
 * @param {string} token JWT Auth token
 * @param {string} postId ID of the post
 * @param {string} content Comment content text
 * @returns {Promise<Object>} Response JSON
 */
export const commentOnPost = async (token, postId, content) => {
  const response = await fetch(`/api/posts/${postId}/comment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ content }),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to add comment");
  }
  return data;
};

/**
 * Delete a post
 * @param {string} token JWT Auth token
 * @param {string} postId ID of the post to delete
 * @returns {Promise<Object>} Response JSON
 */
export const deletePost = async (token, postId) => {
  const response = await fetch(`/api/posts/${postId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to delete post");
  }
  return data;
};

/**
 * Fetch posts liked by a specific user
 * @param {string} username Username of the user
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getUserLikedPosts = async (username, token) => {
  const response = await fetch(`/api/posts/user/${username}/likes`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch liked posts");
  }
  return data;
};

/**
 * Fetch posts commented on by a specific user
 * @param {string} username Username of the user
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getUserCommentedPosts = async (username, token) => {
  const response = await fetch(`/api/posts/user/${username}/comments`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch commented posts");
  }
  return data;
};

/**
 * Fetch top trending tags
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getTrendingTags = async (token) => {
  const response = await fetch("/api/posts/trending-tags", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch trending tags");
  }
  return data;
};

/**
 * Fetch posts matching a specific hashtag
 * @param {string} tag Hashtag to search
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getPostsByHashtag = async (tag, token) => {
  const response = await fetch(`/api/posts/hashtag/${encodeURIComponent(tag)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch posts by hashtag");
  }
  return data;
};
