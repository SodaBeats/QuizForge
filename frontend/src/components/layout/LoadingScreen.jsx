// LoadingScreen.jsx
import { Spinner } from "../ui/Spinner.jsx";
import "./LoadingScreen.css";

export function LoadingScreen({ fullScreen = false, message = "Loading..." }) {
  return (
    <div
      className={`loading-screen ${fullScreen ? "full-screen" : ""}`}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" />
      <p>{message}</p>
    </div>
  );
}
