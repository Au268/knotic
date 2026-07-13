/**
 * Register a new user
 * @param {Object} formData { username, email, password }
 * @returns {Promise<Object>} Response JSON
 */
export const signup = async (formData) => {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });
  
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Signup failed");
  }
  return data;
};

/**
 * Authenticate a user
 * @param {Object} formData { identifier, password }
 * @returns {Promise<Object>} Response JSON
 */
export const login = async (formData) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Login failed");
  }
  return data;
};

/**
 * Fetch current user profile
 * @param {string} token JWT token
 * @returns {Promise<Object>} Response JSON
 */
export const getMe = async (token) => {
  const response = await fetch("/api/auth/me", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to fetch user profile");
  }
  return data;
};
