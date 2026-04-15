const TOKEN_KEY = "token";
const ROLE_KEY = "role";

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const isAuthenticated = () => !!getAuthToken();

export const getUserRole = () => {
  const storedRole = localStorage.getItem(ROLE_KEY);

  if (storedRole) {
    return storedRole;
  }

  const token = getAuthToken();

  if (token === "jwt_admin") {
    return "admin";
  }

  return null;
};

export const getDefaultDashboardRoute = (role) => {
  if (role === "student") return "/student-dashboard";
  if (role === "faculty") return "/faculty-dashboard";
  if (role === "admin") return "/admin-dashboard";
  return "/";
};

export const setAuthSession = ({ token, role }) => {
  localStorage.setItem(TOKEN_KEY, token);

  if (role) {
    localStorage.setItem(ROLE_KEY, role);
    return;
  }

  localStorage.removeItem(ROLE_KEY);
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
};
