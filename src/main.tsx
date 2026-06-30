import { createRoot } from "react-dom/client";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

const DEV_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiZGVtb0B0aGlua3JyLmFpIiwidGVuYW50SWQiOjEsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc4MjgzMzc1MCwiZXhwIjoxODE0MzY5NzUwfQ.L8y46SL40pZLfu8h6W4spJjZWtH82f6Qi27QvExoJjs";

setAuthTokenGetter(() => DEV_TOKEN);

createRoot(document.getElementById("root")!).render(<App />);
