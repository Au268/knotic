/**
 * Fetch user notifications list
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const getNotifications = async (token) => {
  const response = await fetch("/api/notifications", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch notifications");
  }
  return data;
};

/**
 * Mark all notifications as read for current user
 * @param {string} token JWT Auth token
 * @returns {Promise<Object>} Response JSON
 */
export const markNotificationsRead = async (token) => {
  const response = await fetch("/api/notifications/read", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to mark notifications read");
  }
  return data;
};
