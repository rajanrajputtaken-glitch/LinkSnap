import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

console.log('main.tsx loaded');
console.log('Root element:', document.getElementById("root"));

try {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error('Root element not found!');
  } else {
    console.log('Creating root and rendering App...');
    const root = createRoot(rootElement);
    root.render(<App />);
    console.log('App rendered successfully');
  }
} catch (error) {
  console.error('Error rendering app:', error);
}
