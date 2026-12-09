// Apply the saved choice before the first paint. Until a choice is made, follow the device.
(() => {
  const key = "black-white.shishabar.theme";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const valid = value => value === "dark" || value === "light";
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Private browsing may disable storage. */ }

  function apply() {
    const theme = valid(choice) ? choice : (system.matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#11120f" : "#f8f4eb");
    for (const button of document.querySelectorAll("[data-theme-choice]")) {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
    }
  }
  apply();
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    for (const button of document.querySelectorAll("[data-theme-choice]")) {
      button.addEventListener("click", () => {
        choice = button.dataset.themeChoice;
        apply();
        try { localStorage.setItem(key, choice); } catch { /* Keep the choice for this page. */ }
      });
    }
  });
  if (system.addEventListener) system.addEventListener("change", apply);
  else system.addListener(apply);
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue;
      apply();
    }
  });
})();
