/**
 * Centralized config — single source of truth for API URLs.
 * All frontend files should import from here instead of hardcoding URLs.
 */
export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";
