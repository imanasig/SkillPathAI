import { createRoot } from "react-dom/client";
import "./index.css";

console.log("🟢 Starting SkillPathAI application...");

// Error Boundary Component
function ErrorBoundary({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  try {
    return <>{children}</>;
  } catch (error) {
    console.error("❌ Error in ErrorBoundary:", error);
    return <>{fallback}</>;
  }
}

// Fallback component for when App fails to load
function AppFallback({ error }: { error?: Error }) {
  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", background: "#ffe6e6", border: "1px solid #ff0000" }}>
      <h1>🚨 SkillPathAI - Loading Error</h1>
      <p>There was an error loading the main application:</p>
      <pre style={{ background: "#f5f5f5", padding: "10px", fontSize: "12px", overflow: "auto" }}>
        {error?.message || "Unknown error"}
      </pre>
      <details style={{ marginTop: "10px" }}>
        <summary>Stack Trace</summary>
        <pre style={{ background: "#f5f5f5", padding: "10px", fontSize: "10px", overflow: "auto" }}>
          {error?.stack || "No stack trace available"}
        </pre>
      </details>
      <p>Check the browser console for more details.</p>
    </div>
  );
}

// Simple test component
function SimpleTest() {
  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>🎉 SkillPathAI - React Working!</h1>
      <p>✅ Basic React functionality is working</p>
      <p>🔄 Attempting to load full application...</p>
    </div>
  );
}

// Dynamic App loader
async function loadAndRenderApp() {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error("❌ Root element not found!");
    return;
  }

  const root = createRoot(rootElement);

  // First render a loading state
  root.render(<SimpleTest />);

  try {
    console.log("🟡 Importing main App component...");
    
    // Dynamic import with detailed error handling
    const AppModule = await import("./App");
    const App = AppModule.default;
    
    console.log("✅ App component loaded successfully");
    
    // Render the full app with error boundary
    root.render(
      <ErrorBoundary fallback={<AppFallback />}>
        <App />
      </ErrorBoundary>
    );
    
    console.log("✅ Full SkillPathAI app rendered successfully");
    
  } catch (error) {
    console.error("❌ Failed to load App component:", error);
    
    // Render error state
    root.render(<AppFallback error={error as Error} />);
  }
}

console.log("🟡 Initializing SkillPathAI...");
loadAndRenderApp();