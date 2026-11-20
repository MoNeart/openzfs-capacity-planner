import { createRoot } from "react-dom/client";
import Planner from "./page";
import "./globals.css";
import "./converter.css";

createRoot(document.getElementById("root")!).render(<Planner />);
