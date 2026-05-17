import { SERVER_URL } from "../config";

let isRefreshing = false;
let refreshPromise = null;

export const apiFetch = async (url, options = {}) => {
  let token = localStorage.getItem("token");
  
  if (!options.headers) options.headers = {};
  if (token && !options.headers["Authorization"]) {
    options.headers["Authorization"] = `Bearer ${token}`;
  }
  options.credentials = "include";

  let response = await fetch(url, options);

  if (response.status === 401) {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = fetch(`${SERVER_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include"
      })
      .then(async (refreshRes) => {
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          if (data.token) {
            localStorage.setItem("token", data.token);
            return data.token;
          }
        }
        // Only force a logout if the refresh token is explicitly rejected
        if (refreshRes.status === 401 || refreshRes.status === 403) {
            return "LOGOUT";
        }
        return null; // If network error or server down, don't force logout
      })
      .catch((err) => {
        console.error("Refresh token error", err);
        return null;
      })
      .finally(() => {
        isRefreshing = false;
      });
    }

    const newToken = await refreshPromise;

    if (newToken && newToken !== "LOGOUT") {
      options.headers["Authorization"] = `Bearer ${newToken}`;
      return await fetch(url, options);
    } else if (newToken === "LOGOUT") {
      const isFocusing = localStorage.getItem('isFocusMode') === 'true';
      const onLoginPage = window.location.pathname === "/";
      // Always clear the dead token so the login form shows on next render.
      localStorage.removeItem("token");
      // Only force a navigation if we're somewhere that needs auth —
      // redirecting "/" to "/" creates an infinite reload loop.
      if (!isFocusing && !onLoginPage) {
        window.location.href = "/";
      }
    }
  }

  return response;
};
