import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import "leaflet/dist/leaflet.css";
import App from "@/App";
import { GoogleOAuthProvider } from "@react-oauth/google";

const root = ReactDOM.createRoot(document.getElementById("root"));

if (!window.__gsiInitialized) {
  window.__gsiInitialized = true;
}

root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId="348335844994-65uo8mgr8b53r78c6j4vfo2j7b4v3iap.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>,
);
