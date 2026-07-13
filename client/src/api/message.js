/**
 * Send a private direct message
 * @param {string} token JWT Auth token
 * @param {Object} messageData { recipient, content }
 * @returns {Promise<Object>} Response JSON
 */
export const sendMessage = async (token, messageData) => {
  const response = await fetch("/api/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(messageData),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to send message");
  }
  return data;
};

/**
 * Fetch all conversations in inbox list
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getConversations = async (token) => {
  const response = await fetch("/api/messages/conversations", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch conversations");
  }
  return data;
};

/**
 * Fetch chat history with a specific user
 * @param {string} token JWT Auth token
 * @param {string} partnerId User ID of chat partner
 * @returns {Promise<Object>} Response JSON
 */
export const getChatHistory = async (token, partnerId) => {
  const response = await fetch(`/api/messages/${partnerId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch chat history");
  }
  return data;
};
