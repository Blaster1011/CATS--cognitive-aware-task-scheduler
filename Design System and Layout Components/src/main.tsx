import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Fixed: Pointing to the 'app' subfolder
import App from "./app/App"; 

// Fixed: Pointing to the 'styles' subfolder
import "./styles/index.css"; 

const container = document.getElementById("root");

if (!container) {
  throw new Error("Failed to find the root element. Check your index.html");
}

const root = createRoot(container);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);