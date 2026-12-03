const screens = [
  ["fleet", "Overview", "അവലോകനം", "M3 4h7v7H3z M14 4h7v4h-7z M14 12h7v8h-7z M3 15h7v5H3z"],
  ["tank", "Tank level", "ജലനില", "M4 4h16v12a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z M4 12q4-3 8 0t8 0"],
  ["graph", "Level history", "ജലനില ചരിത്രം", "M3 4v16h18 M6 15l4-5 4 2 6-7"],
  ["reports", "Water usage", "ജല ഉപയോഗം", "M4 20v-7h3v7z M10 20V4h3v16z M16 20v-11h3v11z"],
  ["equipment", "Equipment", "ഉപകരണങ്ങൾ", "M4 8h5l1-3h5l1 3h4v11H4z M12 14a3 3 0 1 1 6 0 3 3 0 1 1-6 0"],
  ["groups", "Groups", "ഗ്രൂപ്പുകൾ", "M3 7h7l2 2h9v11H3z M5 4h7l2 2h5"],
  ["logbook", "Alerts", "അലേർട്ടുകൾ", "M4 17h16l-2-3v-4a6 6 0 0 0-12 0v4z M10 20q2 2 4 0"],
  ["settings", "Settings", "ക്രമീകരണങ്ങൾ", "M3 6h18 M3 12h18 M3 18h18 M8 3v6 M16 9v6 M9 15v6"],
  ["add", "Add device", "ഉപകരണം ചേർക്കുക", "M12 5v14 M5 12h14"],
];
const routeToScreen = {
  siteReports:"reports", siteEquipment:"equipment", general:"settings", mobileMore:"fleet",
  groupEditor:"groups", removeGroup:"groups", importGroup:"groups", equipmentHistory:"equipment",
  checks:"tank", battery:"tank", batteryAlerts:"settings", cal:"settings", manage:"settings",
  nameNew:"add", scan:"add",
};
const views = new Set(screens.map(([page]) => page));
const parentAddress = new URL(location.href);
const appAddress = new URL("./app/", parentAddress);
appAddress.searchParams.set("preview", "1");
const device = parentAddress.searchParams.get("device");
if (/^\d{10}$/.test(device ?? "")) {
  appAddress.searchParams.set("device", device);
  const view = parentAddress.searchParams.get("view");
  if (views.has(view)) appAddress.searchParams.set("view", view);
}

const frame = document.querySelector("#app-preview");
const menu = document.querySelector("#screens");
const openApp = document.querySelector("#open-app");
const svgNS = "http://www.w3.org/2000/svg";
const buttons = new Map();
let language;
let hasDevice = false;
let activeScreen = "fleet";
let ready = false;

function renderMenu(lang) {
  const ml = lang === "ml";
  if (lang !== language) {
    language = lang;
    document.documentElement.lang = lang;
    document.querySelector("h1").textContent = ml ? "ആൻഡ്രോയിഡ് പ്രിവ്യൂ" : "Android preview";
    menu.setAttribute("aria-label", ml ? "ആപ്പ് പേജുകൾ" : "App screens");
    openApp.querySelector("span").textContent = ml ? "മുഴുവൻ സ്ക്രീനിൽ തുറക്കുക" : "Open full screen";
    for (const [page, en, mal] of screens) buttons.get(page).lastChild.textContent = ml ? mal : en;
  }
  for (const [page, button] of buttons) {
    const needsTank = !hasDevice && (page === "graph" || page === "tank");
    button.disabled = !ready || needsTank;
    button.title = needsTank ? (ml ? "ആദ്യം ഒരു ഉപകരണം ചേർക്കുക" : "Add a device first") : "";
    if (page === activeScreen) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
}

for (const [page,,, path] of screens) {
  const button = document.createElement("button");
  button.type = "button";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const glyph = document.createElementNS(svgNS, "path");
  glyph.setAttribute("d", path);
  svg.append(glyph);
  button.append(svg, document.createElement("span"));
  button.addEventListener("click", () => {
    if (!button.disabled) frame.contentWindow.postMessage({type:"tankglance:preview:navigate", page}, location.origin);
  });
  buttons.set(page, button);
  menu.append(button);
}

window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
  const message = event.data;
  if (message?.type !== "tankglance:preview:route" || typeof message.page !== "string") return;
  const firstRoute = !ready;
  ready = true;
  hasDevice = message.hasDevice === true;
  if (firstRoute && !hasDevice && !appAddress.searchParams.has("device") && message.page === "fleet") {
    // A fresh preview opens the real pairing form. Existing fleets and explicit
    // device links keep their normal Android startup behavior.
    frame.contentWindow.postMessage({type:"tankglance:preview:navigate", page:"add"}, location.origin);
  }
  activeScreen = routeToScreen[message.page] ?? message.page;
  const doc = frame.contentDocument;
  renderMenu(doc?.documentElement.lang === "ml" ? "ml" : "en");
  // Copy only the public deep-link fields into the full-screen shortcut.
  const current = new URL(frame.contentWindow.location.href);
  const full = new URL("./app/", parentAddress);
  for (const name of ["device", "kit"]) {
    const value = current.searchParams.get(name);
    if (/^\d{10}$/.test(value ?? "")) full.searchParams.set(name, value);
  }
  const view = current.searchParams.get("view");
  if (view && (views.has(view) || Object.hasOwn(routeToScreen, view))) full.searchParams.set("view", view);
  openApp.href = full.href;
});

openApp.href = appAddress.href;
renderMenu(navigator.language.startsWith("ml") ? "ml" : "en");
frame.src = appAddress.href;
