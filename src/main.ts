import { bangs } from "../bang";
import { inject } from "@vercel/analytics";

export interface SearchEngine {
  shortcut: string;
  domain: string;
  searchUrl: string;
}

function validEngine(engine: Partial<SearchEngine> | null): engine is SearchEngine {
  if (typeof engine?.shortcut !== "string" || typeof engine.domain !== "string" ||
      typeof engine.searchUrl !== "string" || !/^https?:\/\//i.test(engine.searchUrl)) return false;
  try {
    return Boolean(new URL(engine.searchUrl).hostname);
  } catch {
    return false;
  }
}

const customBangManager = {
  getCustomBangs: (): SearchEngine[] => {
    try {
      const saved = localStorage.getItem("custom-bangs");
      const entries: unknown = saved ? JSON.parse(saved) : [];
      return Array.isArray(entries) ? entries.filter(validEngine) : [];
    } catch (error) {
      console.error("Failed to load custom bangs:", error);
      return [];
    }
  },

  saveCustomBangs: (bangs: SearchEngine[]): boolean => {
    try {
      localStorage.setItem("custom-bangs", JSON.stringify(bangs));
      buildSearchEngineMap();
      return true;
    } catch (error) {
      console.error("Failed to save custom bangs:", error);
      return false;
    }
  }
};

const searchEngineMap = new Map<string, SearchEngine>();

const buildSearchEngineMap = () => {
  searchEngineMap.clear();

  bangs.forEach(engine => {
    searchEngineMap.set(engine.t, {
      shortcut: engine.t,
      domain: engine.d,
      searchUrl: engine.u
    });
  });

  const userDefinedEngines = customBangManager.getCustomBangs();
  userDefinedEngines.forEach(engine => {
    searchEngineMap.set(engine.shortcut, engine);
  });
};

buildSearchEngineMap();

function getCurrentDefaultEngine(): string {
  try {
    const key = localStorage.getItem("default-bang");
    if (key && searchEngineMap.has(key)) return key;
  } catch {
    // Private browsing may disable site storage.
  }
  return "brave";
}

function setDefaultEngine(key: string): boolean {
  if (!searchEngineMap.has(key)) return false;
  try {
    localStorage.setItem("default-bang", key);
    return true;
  } catch {
    return false;
  }
}

window.addEventListener("storage", event => {
  if (event.key === "custom-bangs" || event.key === null) buildSearchEngineMap();
});

function constructRedirectUrl() {
  const currentUrl = new URL(window.location.href);
  const searchQuery = currentUrl.searchParams.get("q")?.trim() ?? "";
  if (currentUrl.searchParams.get("page") || !searchQuery) {
    handleUIRouting();
    return null;
  }

  // A bang is a token, so URLs, times and site: filters stay intact.
  const trigger = /(?:^|\s)[!:](\S+)/;
  const keyword = searchQuery.match(trigger)?.[1].toLowerCase();
  const targetEngine = (keyword ? searchEngineMap.get(keyword) : undefined)
    ?? searchEngineMap.get(getCurrentDefaultEngine());
  const searchTerms = searchQuery.replace(trigger, "").trim();

  // Navigate to domain if no search terms provided
  if (searchTerms === "")
    return targetEngine ? `https://${targetEngine.domain}` : null;

  // Build search URL with encoded query
  const finalUrl = targetEngine?.searchUrl.replace(
    "{{{s}}}",
    encodeURIComponent(searchTerms).replace(/%2F/g, "/")
  );
  
  return finalUrl || null;
}

async function handleUIRouting() {
  try {
    const webui = await import("./webui");
    webui.handleRouting();
  } catch (error) {
    console.error("Error loading webui:", error);
    // Fallback - render a simple home page
    renderFallbackHomePage();
  }
}

// Simple fallback home page if webui fails to load
function renderFallbackHomePage() {
  const appContainer = document.querySelector<HTMLDivElement>("#app")!;
  appContainer.innerHTML = `
    <div style="text-align: center; padding: 2rem; font-family: system-ui, -apple-system, sans-serif; max-width: 500px; margin: 0 auto;">
      <img src="/favicon.svg" alt="QuickBang logo" style="width: 60px; height: 60px; margin-bottom: 1rem;" />
      <h1 style="font-size: 1.75rem; font-weight: 600; margin-bottom: 1rem;">QuickBang</h1>
      <p style="margin-bottom: 1.5rem; color: #6b7280;">Loading interface...</p>
      <button style="background-color: #3b82f6; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-weight: 500; cursor: pointer;" onclick="window.location.reload()">Retry</button>
    </div>
  `;
}

function executeRedirection() {
  const redirectUrl = constructRedirectUrl();
  if (!redirectUrl) return;
  window.location.replace(redirectUrl);
}

const applySettingsChanges = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const requested = urlParams.get("set-default");
  if (requested) {
    if (setDefaultEngine(requested)) {
      try {
        sessionStorage.setItem("default-engine-changed", "true");
      } catch {
        // The success notice is optional.
      }
    }
    urlParams.delete("set-default");
    const newUrl = window.location.pathname + (urlParams.toString() ? `?${urlParams.toString()}` : "");
    window.location.replace(newUrl);
    return;
  }
  executeRedirection();
};

export const mainFunctions = {
  getCurrentDefaultEngine,
  setDefaultEngine,
  customBangManager
};

// Start the application
inject(); // Initialize Vercel Analytics
applySettingsChanges();
