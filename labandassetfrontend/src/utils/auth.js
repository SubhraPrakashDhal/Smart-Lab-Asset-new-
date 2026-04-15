const TOKEN_KEY = "token";
const ROLE_KEY = "role";
const STATUS_KEY = "accountStatus";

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

export const getUserStatus = () => localStorage.getItem(STATUS_KEY);

export const getDefaultDashboardRoute = (role) => {
  if (role === "student") return "/student-dashboard";
  if (role === "faculty") return "/faculty-dashboard";
  if (role === "admin") return "/admin-dashboard";
  return "/";
};

export const setAuthSession = ({ token, role, status }) => {
  localStorage.setItem(TOKEN_KEY, token);

  if (role) {
    localStorage.setItem(ROLE_KEY, role);
  } else {
    localStorage.removeItem(ROLE_KEY);
  }

  if (status) {
    localStorage.setItem(STATUS_KEY, status);
    return;
  }

  localStorage.removeItem(STATUS_KEY);
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(STATUS_KEY);
};
