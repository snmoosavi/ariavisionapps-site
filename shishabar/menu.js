(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const bar = document.querySelector(".category-bar");
  const nav = bar.querySelector(".category-nav");
  const links = [...nav.querySelectorAll("a[href^='#']")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let activeLink = nav.querySelector("[aria-current]");
  let anchorTarget;
  let bottomAnchor;
  let frame;
  let scrollTimer;

  function activate(link, forceCenter = false) {
    if (activeLink === link && !forceCenter) return;
    activeLink?.removeAttribute("aria-current");
    activeLink = link;
    link.setAttribute("aria-current", "location");
    if (nav.scrollWidth <= nav.clientWidth) return;
    const bounds = link.getBoundingClientRect();
    const offset = bounds.left - nav.getBoundingClientRect().left + (bounds.width - nav.clientWidth) / 2;
    if (forceCenter && !reducedMotion.matches && nav.scrollTo) {
      nav.scrollTo({ left: nav.scrollLeft + offset, behavior: "smooth" });
    } else {
      nav.scrollLeft += offset;
    }
  }

  function atPageEnd() {
    return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  }

  function readCategory() {
    frame = 0;
    if (anchorTarget) return;
    let index = 0;
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const anchorMargin = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
    const line = Math.max(bar.getBoundingClientRect().bottom + 14, scrollPadding + anchorMargin + 2);
    if (atPageEnd()) {
      // On tall screens several final sections can share the same clamped scroll position.
      index = bottomAnchor ? links.indexOf(bottomAnchor) : sections.length - 1;
    } else {
      bottomAnchor = null;
      for (let i = 1; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top > line) break;
        index = i;
      }
    }
    activate(links[index]);
  }

  function settleAnchor() {
    if (anchorTarget && atPageEnd()) {
      const bounds = sections[links.indexOf(anchorTarget)].getBoundingClientRect();
      if (bounds.top >= 0 && bounds.top < window.innerHeight) bottomAnchor = anchorTarget;
    }
    anchorTarget = null;
    if (!frame) frame = requestAnimationFrame(readCategory);
  }

  function onScroll() {
    if (anchorTarget) {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(settleAnchor, 160);
    } else if (!frame) {
      frame = requestAnimationFrame(readCategory);
    }
  }

  function followHash(hash) {
    bottomAnchor = null;
    const link = links.find(entry => entry.hash === hash);
    if (!link) return settleAnchor();
    anchorTarget = link;
    activate(link, true);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(settleAnchor, 200);
  }

  // Ordinary anchors keep their native fragment, back/forward and modifier-click behavior.
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link && !event.defaultPrevented && event.button === 0 &&
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
      followHash(link.hash);
    }
  });
  window.addEventListener("hashchange", () => followHash(location.hash));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("pageshow", () => followHash(location.hash));
  readCategory();

  const photoEntryEnabled = getComputedStyle(document.documentElement).getPropertyValue("--photo-entry").trim() !== "none";
  if ("IntersectionObserver" in window && !reducedMotion.matches && photoEntryEnabled) {
    const appear = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("photo-enter");
          appear.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 });
    document.querySelectorAll(".item-photo").forEach(photo => appear.observe(photo));
  }

  const dialog = document.getElementById("detail");
  const detailPhoto = dialog.querySelector(".detail-image");
  const visual = dialog.querySelector(".detail-visual");
  const retryPhoto = dialog.querySelector(".photo-retry");
  const closeButton = dialog.querySelector(".dialog-close");
  const price = dialog.querySelector(".detail-price");
  const modalSupport = typeof dialog.showModal === "function";
  let openedItem = null;
  let requestedItem = null;
  let busy = false;
  let transition;
  let photoRequest = 0;
  let largePhotoURL;

  function loadLargePhoto(isRetry = false) {
    const request = ++photoRequest;
    retryPhoto.hidden = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (request === photoRequest) detailPhoto.src = image.src;
    };
    image.onerror = () => {
      if (request === photoRequest) retryPhoto.hidden = false;
    };
    const url = new URL(largePhotoURL, document.baseURI);
    if (isRetry) url.searchParams.set("retry", Date.now());
    image.src = url.href;
  }
  retryPhoto.addEventListener("click", () => loadLargePhoto(true));

  function fillDetails(item, photo) {
    const section = item.closest(".menu-section");
    const caption = photo.dataset.caption || "";
    const size = item.querySelector(".item-size")?.textContent;
    dialog.dataset.category = section.id;
    dialog.querySelector(".detail-category").textContent = section.querySelector("h2").textContent;
    dialog.querySelector("#detail-name").textContent = item.querySelector(".item-name").textContent;
    dialog.querySelector("#detail-description").textContent = item.dataset.description;
    dialog.querySelector("#detail-meta").textContent = section.id === "shisha"
      ? "Preis pro Shisha"
      : size;
    price.textContent = item.querySelector(".item-price").textContent;
    detailPhoto.src = photo.currentSrc || photo.src;
    detailPhoto.alt = caption;
    visual.style.setProperty("--photo-background", "url(" + JSON.stringify(detailPhoto.src) + ")");
    const ratio = Number(photo.getAttribute("width")) / Number(photo.getAttribute("height"));
    visual.style.setProperty("--detail-ratio", Math.max(1.05, Math.min(1.85, ratio)));
    largePhotoURL = item.dataset.photo;
    loadLargePhoto();
  }

  function show() {
    if (modalSupport) {
      dialog.showModal();
    } else {
      dialog.dataset.fallback = "";
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("open", "");
    }
    document.documentElement.classList.add("dialog-open");
    closeButton.focus({ preventScroll: true });
  }

  function hide(item) {
    photoRequest++;
    if (modalSupport) dialog.close();
    else dialog.removeAttribute("open");
    document.documentElement.classList.remove("dialog-open");
    item.focus({ preventScroll: true });
  }

  async function morph(from, to, update) {
    if (!document.startViewTransition || reducedMotion.matches || !from.naturalWidth) {
      update();
      return;
    }
    let updated = false;
    function swap() {
      if (updated) return;
      updated = true;
      from.style.removeProperty("view-transition-name");
      update();
      to.style.viewTransitionName = "menu-photo";
    }
    try {
      from.style.viewTransitionName = "menu-photo";
      transition = document.startViewTransition(swap);
      transition.ready.catch(() => {}); // A skipped or unavailable snapshot still runs swap().
      await transition.finished;
    } catch {
      // Older implementations can reject a transition when the page loses visibility.
      if (!updated) swap();
    } finally {
      if (!updated) swap();
      from.style.removeProperty("view-transition-name");
      to.style.removeProperty("view-transition-name");
      transition = null;
    }
  }

  async function requestItem(next) {
    if (requestedItem === next) return;
    requestedItem = next;
    if (busy) {
      transition?.skipTransition();
      return;
    }
    busy = true;
    try {
      while (openedItem !== requestedItem) {
        const opening = !openedItem;
        const item = openedItem || requestedItem;
        const photo = item.querySelector(".item-photo img");
        if (opening) fillDetails(item, photo);
        await morph(opening ? photo : detailPhoto, opening ? detailPhoto : photo, () => {
          if (opening) show();
          else hide(item);
          openedItem = opening ? item : null;
        });
      }
    } finally {
      busy = false;
    }
  }

  document.querySelector(".menu").addEventListener("click", event => {
    const item = event.target.closest("button.item");
    if (item) requestItem(item);
  });
  closeButton.addEventListener("click", () => requestItem(null));
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    requestItem(null);
  });

  function isBackdrop(event) {
    if (dialog.contains(event.target) && event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom;
  }
  let backdropPress = false;
  document.addEventListener("pointerdown", event => {
    backdropPress = dialog.hasAttribute("open") && isBackdrop(event);
  }, true);
  document.addEventListener("click", event => {
    if (backdropPress && dialog.hasAttribute("open") && isBackdrop(event)) {
      event.preventDefault();
      event.stopPropagation();
      requestItem(null);
    }
    backdropPress = false;
  }, true);
  document.addEventListener("keydown", event => {
    if (requestedItem && event.key === "Escape") {
      event.preventDefault();
      requestItem(null);
    } else if (!modalSupport && openedItem && event.key === "Tab") {
      event.preventDefault();
      closeButton.focus();
    }
  });
})();
