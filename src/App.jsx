import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Mood from "./pages/Mood";
import Focus from "./pages/Focus";
import Goals from "./pages/Goals";
import Vision from "./pages/Vision";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Loader from "./components/Loader";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import Share from "./pages/Share";

function Protected({ children }) {
  const token = localStorage.getItem("token");

  if (!token) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const prevPath = useRef(location.pathname);

  // useLayoutEffect runs synchronously before browser paint, preventing the brief page flash
  React.useLayoutEffect(() => {
    if (prevPath.current !== location.pathname) {
      prevPath.current = location.pathname;
      if (location.pathname !== "/" && location.pathname !== "/signup") {
        setLoading(true);
      } else {
        setLoading(false);
      }
    }
  }, [location.pathname]);

  return (
    <>
      {loading && (
        <Loader
          key={location.pathname}
          onComplete={() => setLoading(false)}
        />
      )}
      <div style={{ visibility: loading ? "hidden" : "visible" }}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/support" element={<Support />} />
          <Route path="/share" element={<Protected><Share /></Protected>} />
          <Route 
            path="/profile" 
            element={<Protected><Profile /></Protected>} 
          />

          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />

          <Route
            path="/mood"
            element={
              <Protected>
                <Mood />
              </Protected>
            }
          />

          <Route
            path="/focus"
            element={
              <Protected>
                <Focus />
              </Protected>
            }
          />

          <Route
            path="/goals"
            element={
              <Protected>
                <Goals />
              </Protected>
            }
          />

          <Route
            path="/vision"
            element={
              <Protected>
                <Vision />
              </Protected>
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
   