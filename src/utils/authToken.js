import { SERVER_URL } from "../config";

// In-memory access token store. Keeping the JWT out of localStorage so an
// XSS payload can't read it — the httpOnly refresh cookie remains the only
// thing that survives a reload, and the access token is re-hydrated from it.
let accessToken = null;

export const getToken = () => accessToken;

export const setToken = (token) => {
  accessToken = token || null;
};

export const clearToken = () => {
  accessToken = null;
};

// User-initiated logout. Clears the in-memory token synchronously so callers
// can navigate immediately, then fires the server call to invalidate the
// refresh cookie + DB-stored refresh token in the background.
export const logout = () => {
  accessToken = null;
  fetch(`${SERVER_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  }).catch(() => {});
};

let initPromise = null;

export const initAuth = () => {
  if (initPromise) return initPromise;
  initPromise = fetch(`${SERVER_URL}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
    .then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        if (data.token) accessToken = data.token;
      }
    })
    .catch(() => {
      // Network error — leave token unset; routes will redirect to login.
    });
  return initPromise;
};
