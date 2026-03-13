import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
// import { AuthProvider } from "./context/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <GoogleOAuthProvider clientId="989497365271-06uii102b2epjosv70cjemmn3ogn3eko.apps.googleusercontent.com"> 
        <App />
      </GoogleOAuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);