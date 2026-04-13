const themeState = Object.freeze({
  theme: "light",
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  return <>{children}</>;
};

export const useTheme = () => themeState;
