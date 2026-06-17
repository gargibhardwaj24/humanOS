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
import Notifications from "./pages/Notifications";
import { initAuth, getToken } from "./utils/authToken";

function Protected({ children }) {
  if (!getToken()) return <Navigate to="/" replace />;
  return children;
}

const PUBLIC_PATHS = ["/", "/signup", "/privacy", "/terms", "/support"];
const isAppPath = (p) => !PUBLIC_PATHS.includes(p);

function App() {
  const location = useLocation();
  const [authReady, setAuthReady] = useState(false);
  // Show the loader on initial mount of any app page — covers cold loads
  // (reopened tab), OAuth full-page redirects, and the login → dashboard
  // window.location.href jump. SPA transitions are handled by the layout
  // effect below.
  const [loading, setLoading] = useState(() => isAppPath(location.pathname));
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    initAuth().finally(() => setAuthReady(true));
  }, []);

  React.useLayoutEffect(() => {
    if (prevPath.current !== location.pathname) {
      const wasAuthPage = prevPath.current === "/" || prevPath.current === "/signup";
      const nowAppPage = isAppPath(location.pathname);
      prevPath.current = location.pathname;

      if (wasAuthPage && nowAppPage) {
        setLoading(true);
      } else {
        setLoading(false);
      }
    }
  }, [location.pathname]);

  // Scroll to top on route changeh
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleDoubleClick = (e) => {
      // Ignore double clicks on interactive elements
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input') || e.target.closest('textarea') || e.target.closest('select')) {
        return;
      }

      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    };

    document.addEventListener('dblclick', handleDoubleClick);
    return () => document.removeEventListener('dblclick', handleDoubleClick);
  }, []);

  if (!authReady && isAppPath(location.pathname)) {
    return <Loader />;
  }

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
          <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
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
            path="/goals/*"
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