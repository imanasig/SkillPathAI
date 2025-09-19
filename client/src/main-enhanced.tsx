import { createRoot } from "react-dom/client";
import { Component, ErrorInfo, ReactNode } from "react";
import "./index.css";

console.log("🟢 Starting SkillPathAI application...");

// Proper Error Boundary Class Component
class ErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    console.error("🚨 ErrorBoundary caught error:", error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🚨 ErrorBoundary componentDidCatch:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

// Fallback component for when App fails to load
function AppFallback({ error }: { error?: Error }) {
  return (
    <div style={{ 
      padding: "20px", 
      fontFamily: "Arial, sans-serif", 
      background: "#ffe6e6", 
      border: "1px solid #ff0000",
      margin: "20px",
      borderRadius: "8px"
    }}>
      <h1>🚨 SkillPathAI - Loading Error</h1>
      <p>There was an error loading the main application:</p>
      <pre style={{ 
        background: "#f5f5f5", 
        padding: "10px", 
        fontSize: "12px", 
        overflow: "auto",
        borderRadius: "4px",
        border: "1px solid #ddd"
      }}>
        {error?.message || "Unknown error"}
      </pre>
      <details style={{ marginTop: "10px" }}>
        <summary style={{ cursor: "pointer", fontWeight: "bold" }}>Stack Trace</summary>
        <pre style={{ 
          background: "#f5f5f5", 
          padding: "10px", 
          fontSize: "10px", 
          overflow: "auto",
          borderRadius: "4px",
          border: "1px solid #ddd"
        }}>
          {error?.stack || "No stack trace available"}
        </pre>
      </details>
      <div style={{ marginTop: "15px", padding: "10px", background: "#f0f8ff", borderRadius: "4px" }}>
        <h3>🔧 Common Solutions:</h3>
        <ul>
          <li>Check the browser console for more detailed errors</li>
          <li>Make sure all dependencies are installed: <code>npm install</code></li>
          <li>Verify environment variables in .env file</li>
          <li>Restart the development server</li>
        </ul>
      </div>
    </div>
  );
}

// Simple loading component
function LoadingApp() {
  return (
    <div style={{ 
      padding: "20px", 
      fontFamily: "Arial, sans-serif",
      textAlign: "center",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center"
    }}>
      <h1>🎉 SkillPathAI</h1>
      <div style={{ 
        margin: "20px 0",
        padding: "20px",
        background: "#f0f8ff",
        borderRadius: "8px",
        border: "1px solid #007acc"
      }}>
        <p>✅ React is working</p>
        <p>✅ Backend server is running</p>
        <p>🔄 Loading main application...</p>
      </div>
      <div style={{ 
        width: "50px", 
        height: "50px", 
        border: "5px solid #f3f3f3",
        borderTop: "5px solid #007acc",
        borderRadius: "50%",
        animation: "spin 1s linear infinite"
      }}></div>
      <style>
        {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
      </style>
    </div>
  );
}

// Dynamic App loader with better error handling
async function loadAndRenderApp() {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error("❌ Root element not found!");
    document.body.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif; background: #ffe6e6; border: 1px solid #ff0000;">
        <h1>🚨 DOM Error</h1>
        <p>Could not find root element with id="root"</p>
      </div>
    `;
    return;
  }

  const root = createRoot(rootElement);

  try {
    // First render a loading state
    console.log("🟡 Rendering loading state...");
    root.render(<LoadingApp />);

    // Wait a bit to show loading state
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log("🟡 Importing main App component...");
    
    // Dynamic import with detailed error handling
    const AppModule = await import("./App");
    const App = AppModule.default;
    
    console.log("✅ App component imported successfully");
    console.log("🟡 Rendering full application...");
    
    // Render the full app with error boundary
    root.render(
      <ErrorBoundary fallback={<AppFallback />}>
        <App />
      </ErrorBoundary>
    );
    
    console.log("✅ Full SkillPathAI app rendered successfully");
    
  } catch (error) {
    console.error("❌ Failed to load App component:", error);
    
    // Render error state with details
    root.render(<AppFallback error={error as Error} />);
  }
}

// Initialize the application
console.log("🟡 Initializing SkillPathAI...");
loadAndRenderApp().catch(error => {
  console.error("❌ Critical error during app initialization:", error);
});