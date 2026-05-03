let isRefreshing = false;
let refreshPromise = null;

export const apiFetch = async (url, options = {}) => {
  let token = localStorage.getItem("token");
  
  if (!options.headers) options.headers = {};
  if (token) options.headers["Authorization"] = `Bearer ${token}`;
  options.credentials = "include";

  let response = await fetch(url, options);

  if (response.status === 401) {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = fetch("http://localhost:5000/api/auth/refresh", {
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
        return null;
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

    if (newToken) {
      options.headers["Authorization"] = `Bearer ${newToken}`;
      return await fetch(url, options);
    } else {
      const isFocusing = localStorage.getItem('isFocusMode') === 'true';
      if (!isFocusing) {
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    }
  }

  return response;
};
