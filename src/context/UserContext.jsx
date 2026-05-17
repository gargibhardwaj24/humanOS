import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiFetch } from "../utils/api";
import { getToken } from "../utils/authToken";
import { API_BASE } from "../config";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState({ name: "User", avatar: "", email: "", createdAt: null });
  const [loaded, setLoaded] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      if (!getToken()) return;
      const res = await apiFetch(`${API_BASE}/profile`);
      if (res.ok) {
        const data = await res.json();
        setUser({
          name: data.name || "User",
          avatar: data.avatar || "",
          email: data.email || "",
          createdAt: data.createdAt || null,
        });
      }
    } catch {
      // silently fail — user stays default
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Expose a way for Profile page to update context after edits
  const updateUser = useCallback((updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
  }, []);

  return (
    <UserContext.Provider value={{ user, loaded, refreshUser: fetchUser, updateUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
