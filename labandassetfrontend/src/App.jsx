import React from "react";
import { RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { routes } from "./routes/routes";
import { ThemeProvider } from "./theme/ThemeContext";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  return (
    <ThemeProvider>
      <RouterProvider router={routes} />
      <ToastContainer
        position="top-right"
        autoClose={2000}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
        theme="light"
        toastStyle={{ zIndex: 99999 }}
      />
    </ThemeProvider>
  );
};

export default App;
