// Set the palette before the first paint, including on a cold WebView launch.
(() => {
  const key = "tankglance.appearance";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const normalize = value => value === "dark" || value === "light" ? value : "auto";
  let preference = "auto";
  try { preference = normalize(localStorage.getItem(key)); } catch { /* Session-only mode. */ }

  function apply() {
    const theme = preference === "auto" ? (system.matches ? "dark" : "light") : preference;
    root.dataset.appearance = preference;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    root.style.backgroundColor = theme === "dark" ? "#102021" : "#f4f8f6";
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#172d2d" : "#ffffff";
    const picker = document.getElementById("appAppearance");
    if (picker) picker.value = preference;
    window.dispatchEvent(new Event("tankglance:appearance"));
  }

  document.addEventListener("change", event => {
    if (event.target.id !== "appAppearance") return;
    preference = normalize(event.target.value);
    try { localStorage.setItem(key, preference); } catch { /* Apply for this session. */ }
    apply();
  });
  system.addEventListener("change", () => { if (preference === "auto") apply(); });
  window.addEventListener("storage", event => {
    if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
    preference = normalize(event.key === null ? null : event.newValue);
    apply();
  });
  apply();
})();
