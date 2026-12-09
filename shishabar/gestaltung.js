(() => {
  const entrySelect = document.getElementById("entry");
  const preview = document.getElementById("preview");
  const horizontal = document.getElementById("horizontal");
  const vertical = document.getElementById("vertical");
  const photoEntry = document.getElementById("photo-entry");
  const storageNote = document.getElementById("storage-note");
  const status = document.getElementById("load-status");
  const menuURL = new URL("./index.html", window.location.href);
  const storageKey = "black-white:photo-focus:" + menuURL.pathname;
  const entries = new Map();
  const edits = new Map();

  function isPosition(value) {
    return Array.isArray(value) && value.length === 2 &&
      value.every(number => Number.isInteger(number) && number >= 0 && number <= 100);
  }

  function readEdits() {
    photoEntry.checked = getComputedStyle(document.documentElement).getPropertyValue("--photo-entry").trim() !== "none";
    try {
      const savedMotion = localStorage.getItem(storageKey + ":motion");
      if (savedMotion !== null) photoEntry.checked = savedMotion === "on";
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      for (const [key, position] of Object.entries(saved)) {
        if (entries.has(key) && isPosition(position)) edits.set(key, position);
      }
    } catch {
      // Editing and downloading also work without browser storage.
    }
  }

  function saveEdits() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(edits)));
      localStorage.setItem(storageKey + ":motion", photoEntry.checked ? "on" : "off");
    } catch {
      storageNote.textContent = "Dieser Browser kann Änderungen nur bis zum Schließen der Seite behalten. Lade die CSS-Datei zum Sichern herunter.";
    }
  }

  function showPosition(position) {
    horizontal.value = position[0];
    vertical.value = position[1];
    const x = position[0] + "%";
    const y = position[1] + "%";
    document.getElementById("horizontal-value").textContent = x;
    document.getElementById("vertical-value").textContent = y;
    horizontal.setAttribute("aria-valuetext", x);
    vertical.setAttribute("aria-valuetext", y);
    preview.style.objectPosition = x + " " + y;
  }

  function positionFor(key) {
    return edits.get(key) || entries.get(key).published;
  }

  function selectEntry() {
    const entry = entries.get(entrySelect.value);
    preview.src = entry.src;
    preview.alt = entry.alt;
    document.getElementById("preview-name").textContent = entry.name;
    showPosition(positionFor(entrySelect.value));
  }

  function adjust() {
    const position = [horizontal.valueAsNumber, vertical.valueAsNumber];
    edits.set(entrySelect.value, position);
    showPosition(position);
    saveEdits();
  }

  function download() {
    const rules = ["/* Bildpositionen der Black & White Menükarte */"];
    rules.push(":root { --photo-entry: " + (photoEntry.checked ? "photo-enter" : "none") + "; }");
    for (const key of entries.keys()) {
      const [x, y] = positionFor(key);
      const selector = '.item[data-key="' + CSS.escape(key) + '"]';
      rules.push(selector + " { --focus: " + x + "% " + y + "%; }");
    }
    const file = new Blob([rules.join("\n") + "\n"], { type: "text/css;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fokus.css";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function loadMenu() {
    const response = await fetch(menuURL, { cache: "no-cache" });
    if (!response.ok) throw new Error("Menu unavailable");
    const menu = new DOMParser().parseFromString(await response.text(), "text/html");
    const probe = document.createElement("span");
    probe.className = "item";
    probe.hidden = true;
    document.body.append(probe);
    try {
      for (const card of menu.querySelectorAll(".item[data-key]")) {
        const key = card.dataset.key;
        const image = card.querySelector(".item-photo img");
        const src = card.dataset.photo || image?.getAttribute("src");
        const name = card.querySelector(".item-name")?.textContent.trim();
        if (!key || !src || !name || entries.has(key)) continue;
        probe.dataset.key = key;
        const focus = getComputedStyle(probe).getPropertyValue("--focus").trim();
        const match = /^(\d+)%\s+(\d+)%$/.exec(focus);
        const published = match ? [Number(match[1]), Number(match[2])] : [50, 50];
        entries.set(key, {
          name,
          src: new URL(src, response.url).href,
          alt: image.getAttribute("alt") || name,
          published: isPosition(published) ? published : [50, 50]
        });
        const category = card.closest("section")?.querySelector("h2")?.textContent.trim();
        entrySelect.add(new Option(category ? category + " · " + name : name, key));
      }
    } finally {
      probe.remove();
    }
    if (!entries.size) throw new Error("No menu images");
    readEdits();
    selectEntry();
    status.hidden = true;
    document.getElementById("editor").hidden = false;
  }

  entrySelect.addEventListener("change", selectEntry);
  horizontal.addEventListener("input", adjust);
  vertical.addEventListener("input", adjust);
  photoEntry.addEventListener("change", saveEdits);
  document.getElementById("reset").addEventListener("click", () => {
    edits.delete(entrySelect.value);
    showPosition(positionFor(entrySelect.value));
    saveEdits();
  });
  document.getElementById("download").addEventListener("click", download);
  loadMenu().catch(() => {
    status.textContent = "Die Bilder konnten nicht geladen werden. Öffne diese Seite über die Website und lade sie erneut.";
  });
})();
