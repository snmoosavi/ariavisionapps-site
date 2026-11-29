// Apply preferences before the first paint. German is the intentional default.
(() => {
  let lang = 'de', theme = 'light';
  try {
    const savedLang = localStorage.getItem('area-food-Lieferando.lang');
    const savedTheme = localStorage.getItem('area-food-Lieferando.theme');
    if (['de', 'en'].includes(savedLang)) lang = savedLang;
    if (['light', 'dark', 'forest'].includes(savedTheme)) theme = savedTheme;
  } catch { /* Preferences remain usable for this session without storage. */ }
  document.documentElement.lang = lang;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
})();
