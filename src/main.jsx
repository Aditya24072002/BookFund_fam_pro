import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import { store } from './redux/store'

// ===============================================
// Deployment version check
// Clears browser caches when the server reports a new version
// (GET /api/version on the same origin, e.g. {"version":"1.0.3"})
// ===============================================
const VERSION_ENDPOINT = "/api/version";
const VERSION_KEY = "app_version";
const RELOAD_FLAG = "cache_cleared_reload";
const KEYS_TO_KEEP = ["authToken", "refreshToken", "theme"];

function clearStorageKeeping(storage) {
  const kept = {};
  KEYS_TO_KEEP.forEach((key) => {
    const value = storage.getItem(key);
    if (value !== null) kept[key] = value;
  });
  storage.clear();
  Object.entries(kept).forEach(([key, value]) => {
    storage.setItem(key, value);
  });
}

async function checkAppVersion() {
  // Skip once right after our own reload
  if (sessionStorage.getItem(RELOAD_FLAG)) {
    sessionStorage.removeItem(RELOAD_FLAG);
    return;
  }

  let serverVersion;
  try {
    const res = await fetch(`${VERSION_ENDPOINT}?t=${Date.now()}`, {
      method: "GET",
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (!res.ok) throw new Error("Unable to fetch app version");
    serverVersion = (await res.json()).version;
    if (!serverVersion) throw new Error("Server version is missing");
  } catch (error) {
    console.error("[CacheCheck]", error);
    return;
  }

  const savedVersion = localStorage.getItem(VERSION_KEY);
  if (!savedVersion) {
    localStorage.setItem(VERSION_KEY, serverVersion);
    return;
  }

  if (savedVersion !== serverVersion) {
    console.log("[CacheCheck] New version detected", {
      oldVersion: savedVersion,
      newVersion: serverVersion,
    });

    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
        console.log("[CacheCheck] Browser caches cleared");
      }
    } catch (error) {
      console.error("[CacheCheck] Cache Storage error", error);
    }

    try {
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((r) => r.unregister()));
        console.log("[CacheCheck] Service workers unregistered");
      }
    } catch (error) {
      console.error("[CacheCheck] Service worker error", error);
    }

    try {
      clearStorageKeeping(localStorage);
    } catch (error) {
      console.error("[CacheCheck] Local storage error", error);
    }

    try {
      clearStorageKeeping(sessionStorage);
    } catch (error) {
      console.error("[CacheCheck] Session storage error", error);
    }

    localStorage.setItem(VERSION_KEY, serverVersion);
    sessionStorage.setItem(RELOAD_FLAG, "1");
    console.log("[CacheCheck] Reloading application");
    window.location.reload();
  }
}

async function startApp() {
  try {
    console.log("[App] Checking deployment version...");
    await checkAppVersion();
    console.log("[App] Version check completed");
  } catch (error) {
    console.error("Cache version check failed:", error);
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </StrictMode>
  );
}

startApp();
