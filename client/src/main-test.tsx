import { createRoot } from "react-dom/client";

function SimpleApp() {
  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>SkillPathAI - Test App</h1>
      <p>If you can see this, React is working!</p>
      <button onClick={() => alert("Button clicked!")}>
        Test Button
      </button>
    </div>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<SimpleApp />);
} else {
  console.error("Root element not found!");
}