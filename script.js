"use strict";

const page = document.documentElement;
const themeButton = document.getElementById("theme-toggle");
const menuButton = document.getElementById("menu-toggle");
const navigation = document.getElementById("section-nav");

function setTheme(theme, remember = false) {
  page.dataset.theme = theme;
  const next = theme === "dark" ? "light" : "dark";
  const label = "Switch to " + next + " theme";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#121313" : "#f8f8f5";
  if (remember) {
    try { localStorage.setItem("mjm-theme", theme); } catch { /* Theme still applies for this visit. */ }
  }
}

setTheme(page.dataset.theme);
themeButton.addEventListener("click", () => setTheme(page.dataset.theme === "dark" ? "light" : "dark", true));
window.addEventListener("storage", event => {
  if (event.key === "mjm-theme") setTheme(event.newValue === "light" ? "light" : "dark");
});

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  navigation.classList.toggle("is-open", open);
}

menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") === "false"));
document.addEventListener("click", event => {
  if (!navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia("(max-width: 64rem)").addEventListener("change", () => setMenu(false));

// Use one set of contact destinations for the sidebar and the pop-up.
const profileLinks = document.getElementById("profile-links");
const contactMethods = document.querySelector("#panel-contact .contact-methods");
for (const item of profileLinks.children) contactMethods.append(item.cloneNode(true));

document.querySelectorAll("[data-home]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (location.pathname !== new URL(link.href).pathname) return;
    event.preventDefault();
    setMenu(false);
    if (location.hash || location.search) history.replaceState(history.state, "", link.href);
    document.getElementById("main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
});

const contact = document.getElementById("panel-contact");
const contactButton = document.querySelector('[data-open="contact"]');

function openContact() {
  setMenu(false);
  if (!contact.open) contact.showModal();
  page.classList.add("dialog-open");
  contact.querySelector("h2").focus({ preventScroll: true });
}

contactButton.addEventListener("click", openContact);
contact.querySelector("[data-close]").addEventListener("click", () => contact.close());
let pressedBackdrop = false;
contact.addEventListener("pointerdown", event => { pressedBackdrop = event.target === contact; });
contact.addEventListener("click", event => {
  if (pressedBackdrop && event.target === contact) contact.close();
});
contact.addEventListener("close", () => {
  page.classList.remove("dialog-open");
  if (location.hash === "#contact") history.replaceState(history.state, "", location.pathname + location.search);
  contactButton.focus({ preventScroll: true });
});

// Preserve bookmarked sections from the one-page portfolio.
const oldSections = new Map([
  ["education", "education.html"], ["experience", "experience.html#experience"], ["skills", "experience.html#skills"],
  ["research", "research.html"], ["projects", "research.html#projects"], ["publications", "research.html#publications"],
  ["posters", "research.html#posters"], ["achievements", "achievements.html"], ["honors", "achievements.html"],
  ["hobbies", "hobbies.html"], ["star-collector", "hobbies.html#star-collector"],
]);

function followBookmark() {
  const hash = location.hash.slice(1);
  if (hash === "contact") {
    openContact();
  } else if (document.body.dataset.page === "home" && oldSections.has(hash)) {
    location.replace(oldSections.get(hash));
  }
}
followBookmark();
window.addEventListener("hashchange", followBookmark);
window.addEventListener("pageshow", event => {
  setMenu(false);
  if (event.persisted) {
    try { setTheme(localStorage.getItem("mjm-theme") === "light" ? "light" : "dark"); } catch { /* Use the restored theme. */ }
  }
});
