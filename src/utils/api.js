export const apiFetch = async (url, options = {}) => {
  let token = localStorage.getItem("token");
  
  if (!options.headers) options.headers = {};
  if (token) options.headers["Authorization"] = `Bearer ${token}`;

  let response = await fetch(url, options);

  if (response.status === 401) {
    // Attempt to refresh the token using the HttpOnly cookie
    try {
      const refreshRes = await fetch("http://localhost:5000/api/auth/refresh", {
        method: "POST",
        // Setting credentials includes the HttpOnly refresh token cookie automatically
        credentials: "include" 
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json();
        if (data.token) {
          localStorage.setItem("token", data.token);
          // Retry the original request with the new access token
          options.headers["Authorization"] = `Bearer ${data.token}`;
          return await fetch(url, options);
        }
      } else {
        // Refresh failed — but don't force logout if an active focus session is running
        const isFocusing = localStorage.getItem('isFocusMode') === 'true';
        if (!isFocusing) {
          localStorage.removeItem("token");
          window.location.href = "/";
        }
      }
    } catch (err) {
      console.error("Refresh token error", err);
      const isFocusing = localStorage.getItem('isFocusMode') === 'true';
      if (!isFocusing) {
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    }
  }

  return response;
};
