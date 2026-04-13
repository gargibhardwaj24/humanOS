import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Mood from "./pages/Mood";
import Focus from "./pages/Focus";
import Goals from "./pages/Goals";
import Vision from "./pages/Vision";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";

function Protected({ children }) {
  const token = localStorage.getItem("token");

  if (!token) return <Login />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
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
  );
}

export default App;   