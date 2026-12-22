import "./global.css";
import { bangs } from "../bang";
import { mainFunctions, type SearchEngine } from "./main";
import { brands, icon, keycap } from "./art";

const font = document.createElement("link");
font.rel = "stylesheet";
font.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..1000&display=swap";
document.head.append(font);

const app = document.querySelector<HTMLDivElement>("#app")!;
const { customBangManager: store, getCurrentDefaultEngine } = mainFunctions;
const popular = ["g", "yt", "gh", "w", "r"];
const engines = ["brave", "g", "p", "c", "yt", "gi", "gh", "ddg", "b", "w", "r"];
const setupUrl = "https://quickbang.aysh.me/?q=%s";
const scheme = matchMedia("(prefers-color-scheme: dark)");
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => app.querySelector<T>(selector)!;
const page = () => new URLSearchParams(location.search).get("page");
const label = (key: string) => bangs.find(b => b.t === key)?.s || key;

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, style = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  return node;
}

function badge(key: string) {
  const badge = element("span", "", "brand-icon");
  badge.setAttribute("aria-hidden", "true");
  if (Object.hasOwnProperty.call(brands, key)) {
    badge.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${brands[key]}</svg>`;
  } else badge.textContent = key.slice(0, 1).toUpperCase();
  return badge;
}

let preferredTheme: string | null = null;
try {
  preferredTheme = localStorage.getItem("qb-theme");
} catch {
  // Use system preferences until the user picks a theme.
}

function theme() {
  const dark = preferredTheme ? preferredTheme === "dark" : scheme.matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  $("#theme").setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
    meta.content = dark ? "#191915" : "#faf7ed";
  });
}

let noticeTimer = 0;
function announce(message: string) {
  const status = $("#notice");
  status.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => status.textContent = "", 2800);
}

const instructions: Record<string, string> = {
  Chrome: "In Settings → Search engine → Manage search engines and site search, choose Add under Site search.",
  Brave: "In Settings → Search engines → Manage search engines, choose Add under Site search.",
  Firefox: "In Settings → Search, find Search Shortcuts and choose Add. If Add is unavailable, update Firefox.",
  Edge: "In Settings → Privacy, search, and services → Address bar and search → Manage search engines, choose Add.",
  "Brave mobile": "In Settings → Search engines, choose Add search engine if available on your device."
};

function home() {
  $("main").innerHTML = `
    <section class="hero">
      <h1>One search.<br>Any site<span>.</span></h1>
      ${keycap}
      <p>Search with ${Math.floor(bangs.length / 1000)},000+ shortcuts called bangs. Type <b>!yt</b> or <b>:yt</b> before a query to search YouTube directly.</p>
      <form role="search" action="/" class="search">
        ${icon("search")}
        <input id="query" aria-label="Search the web" name="q" required pattern=".*\\S.*" placeholder="!yt how to make espresso" autocomplete="off" autocapitalize="off" spellcheck="false">
        <kbd>/</kbd><button aria-label="Search" title="Search">${icon("enter")}</button>
      </form>
      <div id="popular"></div>
    </section>
    <section id="setup" class="band">
      <div><h2>Set up your browser</h2><p>Use QuickBang right from your address bar.</p></div>
      <div>
        <div class="copy-field">
          <input aria-label="QuickBang search URL" id="setup-url" readonly value="${setupUrl}">
          <button id="copy-url">${icon("copy")} Copy</button>
        </div>
        <details><summary>Browser instructions ${icon("plus")}</summary>
          <select id="browser" aria-label="Browser"></select>
          <ol><li id="instructions"></li><li>Name it <strong>QuickBang</strong>, use <strong>qb</strong> as the shortcut and paste the URL above.</li>
          <li>Save it, then select QuickBang as your default search engine.</li></ol>
        </details>
      </div>
    </section>
    <section class="band"><div><h2>Default search engine</h2><p>Where searches go without a shortcut.</p></div>
      <form id="default"><select id="default-engine-select" aria-label="Default search engine"></select>
      <button id="set-default-engine" class="solid">Set default</button></form>
    </section>`;
  const custom = store.getCustomBangs();
  const names = (key: string) => custom.find(engine => engine.shortcut === key)?.domain || label(key);
  for (const key of popular) {
    const button = element("button", "", "shortcut");
    button.append(badge(key), element("code", `!${key}`));
    button.title = names(key);
    button.setAttribute("aria-label", `Use !${key} · ${names(key)}`);
    button.onclick = () => insertBang(key);
    $("#popular").append(button);
  }
  const more = element("a", "All bangs");
  more.href = "/?page=directory";
  more.insertAdjacentHTML("beforeend", icon("arrow"));
  $("#popular").append(more);
  const browser = $<HTMLSelectElement>("#browser");
  Object.keys(instructions).forEach(name => browser.add(new Option(name)));
  const showGuide = () => $("#instructions").textContent = instructions[browser.value];
  browser.onchange = showGuide;
  showGuide();
  const url = $<HTMLInputElement>("#setup-url");
  url.onclick = () => url.select();
  $("#copy-url").onclick = async () => {
    const button = $("#copy-url");
    try {
      await navigator.clipboard.writeText(setupUrl);
      button.innerHTML = `${icon("check")} Copied`;
      announce("Search URL copied");
      setTimeout(() => button.innerHTML = `${icon("copy")} Copy`, 2000);
    } catch {
      url.select();
      announce("URL selected. Press Ctrl+C or ⌘C to copy.");
    }
  };
  const select = $<HTMLSelectElement>("#default-engine-select");
  const current = getCurrentDefaultEngine();
  for (const key of new Set([...engines, ...custom.map(b => b.shortcut), current])) {
    select.add(new Option(`${names(key)}  (!${key})`, key));
  }
  select.value = current;
  $("#default").onsubmit = event => {
    event.preventDefault();
    announce(mainFunctions.setDefaultEngine(select.value)
      ? `${names(select.value)} is now your default`
      : "Could not save this default. Check site storage and engine availability.");
  };
}

function insertBang(key: string) {
  if (page()) navigate("/");
  const input = $<HTMLInputElement>("#query");
  input.value = `!${key} ${input.value.trim().replace(/^[!:]\S+\s*/, "")}`;
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

function directory() {
  $("main").innerHTML = `<section class="subpage">
    <h1>All bangs<span>.</span></h1>
    <p>Pick a shortcut to try it in the search box.</p>
    <div class="search">${icon("search")}<input type="search" id="filter" aria-label="Find a shortcut" placeholder="Search by site, domain or !bang" autocomplete="off"><kbd>/</kbd></div>
    <div class="results-head"><span id="count" role="status"></span><a href="/?page=custom-bangs">${icon("plus")} Custom bang</a></div>
    <div id="results"></div>
    <div class="pager"><button id="prev">Previous</button><span id="position"></span><button id="next">Next</button></div>
  </section>`;
  const custom = store.getCustomBangs();
  const keys = new Set(custom.map(b => b.shortcut));
  const entries = [
    ...custom.map(b => ({ t: b.shortcut, s: b.domain, d: b.domain })),
    ...bangs.filter(b => !keys.has(b.t))
  ];
  const top = [...popular, ...engines];
  const featured = [...new Set(top)].flatMap(key => entries.filter(b => b.t === key));
  const ordered = [...featured, ...entries.filter(b => !top.includes(b.t))];
  const input = $<HTMLInputElement>("#filter");
  const size = 24;
  let offset = 0;
  let matches = ordered;
  function render() {
    const list = $("#results");
    list.replaceChildren();
    for (const { t, s, d } of matches.slice(offset, offset + size)) {
      const button = element("button", "", "result");
      const site = element("span", s);
      site.append(element("small", keys.has(t) ? "Custom" : d));
      button.append(badge(t), site, element("code", `!${t}`));
      button.onclick = () => insertBang(t);
      list.append(button);
    }
    $("#count").textContent = matches.length ? `${matches.length.toLocaleString("en-US")} shortcuts` : "No matches. Try a shorter name.";
    $(".pager").hidden = matches.length <= size;
    $("#position").textContent = `${1 + offset / size} / ${Math.ceil(matches.length / size)}`;
    $<HTMLButtonElement>("#prev").disabled = !offset;
    $<HTMLButtonElement>("#next").disabled = offset + size >= matches.length;
  }
  input.oninput = () => {
    const term = input.value.trim().toLowerCase().replace(/^[!:]/, "");
    matches = term ? ordered.filter(b => `${b.t} ${b.s} ${b.d}`.toLowerCase().includes(term))
      .sort((a, b) => Number(b.t === term) - Number(a.t === term)) : ordered;
    offset = 0;
    render();
  };
  input.onkeydown = event => {
    if (event.key !== "Enter" || event.isComposing || !matches[offset]) return;
    event.preventDefault();
    insertBang(matches[offset].t);
  };
  function turn(delta: number) {
    offset += delta;
    render();
    $(".result").focus({ preventScroll: true });
    $(".results-head").scrollIntoView();
  }
  $("#prev").onclick = () => turn(-size);
  $("#next").onclick = () => turn(size);
  render();
}

function customPage() {
  $("main").innerHTML = `<section class="subpage">
    <h1>Custom bangs<span>.</span></h1><p>Your shortcuts stay in this browser and override matching built-in bangs.</p>
    <div class="editor">
      <form id="custom-form">
        <h2 id="editor-title">New shortcut</h2>
        <label>Shortcut<input required id="shortcut" placeholder="dev" autocapitalize="off"></label>
        <label>Domain<input required id="domain" placeholder="dev.to"></label>
        <label>Search URL<input required id="searchUrl" type="url" placeholder="https://dev.to/search?q={{{s}}}"></label>
        <p>Use <code>{{{s}}}</code> where the search terms go.</p>
        <div id="error" role="alert"></div>
        <div class="actions"><button class="solid" id="save">Add bang</button><button type="button" id="cancel" hidden>Cancel</button></div>
      </form>
      <div><h2>My bangs</h2><div id="mine"></div></div>
    </div>
    <dialog aria-labelledby="delete-title"><form method="dialog"><h2 id="delete-title"></h2>
      <p>This removes the shortcut from this browser.</p>
      <div class="actions"><button autofocus>Cancel</button><button class="solid" value="delete">Delete</button></div>
    </form></dialog>
  </section>`;
  const items = store.getCustomBangs();
  const form = $<HTMLFormElement>("#custom-form");
  const shortcut = $<HTMLInputElement>("#shortcut");
  const domain = $<HTMLInputElement>("#domain");
  const searchUrl = $<HTMLInputElement>("#searchUrl");
  const dialog = $<HTMLDialogElement>("dialog");
  let editing = -1;
  function edit(index: number) {
    editing = index;
    const item = items[index];
    shortcut.value = item?.shortcut || "";
    domain.value = item?.domain || "";
    searchUrl.value = item?.searchUrl || "";
    $("#editor-title").textContent = item ? "Edit shortcut" : "New shortcut";
    $("#save").textContent = item ? "Save changes" : "Add bang";
    $("#cancel").hidden = !item;
    $("#error").textContent = "";
    shortcut.focus();
  }
  function save(original: SearchEngine | undefined, replacement?: SearchEngine) {
    const entries = store.getCustomBangs();
    const index = entries.findIndex(entry => entry.shortcut === original?.shortcut);
    const latest = entries[index];
    const error = $("#error");
    if (original && (!latest || latest.domain !== original.domain || latest.searchUrl !== original.searchUrl)) {
      error.textContent = `!${original.shortcut} was changed or removed elsewhere. Nothing was saved. Copy your draft before reloading.`;
      error.scrollIntoView({ block: "nearest" });
      return;
    }
    if (replacement) {
      if (entries.some((entry, i) => i !== index && entry.shortcut === replacement.shortcut)) {
        error.textContent = `!${replacement.shortcut} already exists. Choose another shortcut or edit the existing one.`;
        return;
      }
      entries[index < 0 ? entries.length : index] = replacement;
    } else if (original) {
      entries.splice(index, 1);
    }
    const current = getCurrentDefaultEngine();
    if (!store.saveCustomBangs(entries)) return announce("Unable to save. Check site storage.");
    const updateDefault = original?.shortcut === current && current !== replacement?.shortcut;
    const defaultFailed = updateDefault && !mainFunctions.setDefaultEngine(replacement?.shortcut ?? "brave");
    const message = replacement ? `Saved !${replacement.shortcut}` : `Deleted !${original?.shortcut}`;
    customPage();
    $("#shortcut").focus();
    if (defaultFailed) {
      $("#error").textContent = `${message}, but the default engine could not be updated. Current default: !${getCurrentDefaultEngine()}.`;
    } else announce(message);
  }
  $("#cancel").onclick = () => edit(-1);
  form.onsubmit = event => {
    event.preventDefault();
    const item = {
      shortcut: shortcut.value.trim().toLowerCase().replace(/^[!:]/, ""),
      domain: domain.value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, ""),
      searchUrl: searchUrl.value.trim()
    };
    const error = $("#error");
    if (!/^[^\s!:]+$/.test(item.shortcut)) return error.textContent = "Enter a shortcut without spaces, ! or :.";
    try {
      if (/[\s/@?#\\]/.test(item.domain) || !new URL(`https://${item.domain}`).hostname) throw Error();
    } catch {
      return error.textContent = "Enter a domain like dev.to, without a path.";
    }
    if (!/^https?:\/\//i.test(item.searchUrl) || !item.searchUrl.includes("{{{s}}}")) {
      return error.textContent = "Use an HTTP or HTTPS URL containing {{{s}}}.";
    }
    save(items[editing], item);
  };
  if (!items.length) $("#mine").append(element("p", "No custom bangs yet. Add your first shortcut here."));
  items.forEach((item, index) => {
    const row = element("div", "", "saved");
    const text = element("div", `!${item.shortcut}`);
    text.append(element("small", item.domain), element("small", item.searchUrl));
    row.append(text);
    for (const action of ["edit", "trash"] as const) {
      const button = element("button", "", "tool");
      button.innerHTML = icon(action);
      button.setAttribute("aria-label", `${action === "edit" ? "Edit" : "Delete"} !${item.shortcut}`);
      button.onclick = () => {
        if (action === "edit") return edit(index);
        $("#delete-title").textContent = `Delete !${item.shortcut}?`;
        dialog.returnValue = "";
        dialog.onclose = () => {
          if (dialog.returnValue === "delete") save(item);
        };
        dialog.showModal();
      };
      row.append(button);
    }
    $("#mine").append(row);
  });
}

function navigate(url: string) {
  history.pushState({}, "", url);
  handleRouting();
  window.scrollTo(0, 0);
  $("main").focus({ preventScroll: true });
}

export function handleRouting() {
  app.innerHTML = `<header>
    <a href="/" class="logo"><img src="/favicon.svg" width="32" height="36" alt="">QuickBang</a>
    <nav><a href="/?page=directory">${icon("grid")}Bang directory</a>
    <a href="/?page=custom-bangs">${icon("plus")}Custom bangs</a></nav>
    <button id="theme" class="tool"></button>
  </header>
  <main tabindex="-1"></main>
  <footer>
    <span>Made by <a href="https://aysh.me">Ayush Sharma</a></span>
    <a href="https://github.com/CyberBoyAyush/QuickBang">${badge("gh").outerHTML} GitHub</a>
    <span>Shortcuts from <a href="https://duckduckgo.com/bang.html">DuckDuckGo</a></span>
  </footer>
  <div id="notice" role="status"></div>`;
  theme();
  $("#theme").onclick = () => {
    preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    theme();
    try {
      localStorage.setItem("qb-theme", preferredTheme);
    } catch {
      // Keep the selection in memory when storage is unavailable.
    }
  };
  const active = page();
  if (active === "custom-bangs") customPage();
  else if (active === "directory") directory();
  else home();
  app.querySelectorAll("nav a").forEach(a => {
    if (a.getAttribute("href") === location.pathname + location.search) a.setAttribute("aria-current", "page");
  });
  document.title = `${active === "directory" ? "Bang directory" : active === "custom-bangs" ? "Custom bangs" : "Search shortcuts"} · QuickBang`;
  try {
    if (sessionStorage.getItem("default-engine-changed")) {
      sessionStorage.removeItem("default-engine-changed");
      announce(`Default engine: !${getCurrentDefaultEngine()}`);
    }
  } catch {
    // The status message is optional when session storage is unavailable.
  }
}

app.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="/"]');
  if (!link) return;
  event.preventDefault();
  navigate(link.href);
});
window.addEventListener("popstate", handleRouting);
scheme.addEventListener("change", theme);
document.addEventListener("keydown", event => {
  if (event.metaKey || event.ctrlKey || event.altKey || $("dialog[open]")) return;
  const input = $<HTMLInputElement>("#query, #filter");
  if (!input) return;
  if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLSelectElement)) {
    event.preventDefault();
    input.focus();
  } else if (event.key === "Escape" && event.target === input) {
    input.value = "";
    input.dispatchEvent(new Event("input"));
    input.blur();
  }
});
