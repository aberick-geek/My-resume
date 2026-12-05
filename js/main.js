/* Renders the portfolio from content.json (EN/DE).
   Edit the content with the local editor (editor/index.html), not here. */
(function () {
  "use strict";

  // Fixed interface texts (section titles, buttons, labels).
  var UI = {
    en: {
      "skip": "Skip to content", "menu": "Menu", "theme": "Dark mode",
      "nav.experience": "Experience", "nav.projects": "Projects", "nav.skills": "Skills",
      "nav.education": "Education", "nav.contact": "Contact",
      "cv": "Download CV (PDF)", "getInTouch": "Get in touch", "profiles": "Profiles",
      "facts": "Key facts", "experience": "Experience", "projects": "Projects",
      "skills": "Skills", "languages": "Languages", "education": "Education",
      "technologies": "Technologies", "moreCode": "More code on",
      "contactTitle": "Let’s talk", "writeEmail": "Write an email",
      "email": "Email", "phone": "Phone", "location": "Location",
      "footerCv": "CV (PDF)"
    },
    de: {
      "skip": "Zum Inhalt springen", "menu": "Menü", "theme": "Dunkler Modus",
      "nav.experience": "Erfahrung", "nav.projects": "Projekte", "nav.skills": "Kenntnisse",
      "nav.education": "Ausbildung", "nav.contact": "Kontakt",
      "cv": "Lebenslauf herunterladen (PDF)", "getInTouch": "Kontakt aufnehmen", "profiles": "Profile",
      "facts": "Auf einen Blick", "experience": "Berufserfahrung", "projects": "Projekte",
      "skills": "Kenntnisse", "languages": "Sprachen", "education": "Ausbildung",
      "technologies": "Technologien", "moreCode": "Mehr Code auf",
      "contactTitle": "Kontakt", "writeEmail": "E-Mail schreiben",
      "email": "E-Mail", "phone": "Telefon", "location": "Ort",
      "footerCv": "Lebenslauf (PDF)"
    }
  };
  var META = {
    en: "Aberick Ndemmenou – IT Working Student · Networks & Systems · Web & Mobile",
    de: "Aberick Ndemmenou – Werkstudent IT · Netzwerk & Systeme · Web & Mobile"
  };

  var root = document.documentElement;
  var main = document.getElementById("main");
  var isPreview = /[?&]preview\b/.test(location.search);
  var content = null;
  var lang = "en";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Bilingual value: {en, de} object, or a plain string "English | Deutsch".
  function t(v) {
    if (v == null) return "";
    if (typeof v === "string") {
      var parts = v.split(" | ");
      return lang === "de" && parts[1] ? parts[1] : parts[0];
    }
    return v[lang] || v.en || "";
  }
  function u(k) { return UI[lang][k] || UI.en[k]; }
  function has(v) { return t(v).trim() !== ""; }
  function list(a) { return Array.isArray(a) ? a : []; }
  function tags(a) {
    a = list(a).filter(function (x) { return has(x); });
    if (!a.length) return "";
    return '<ul class="tags" aria-label="' + esc(u("technologies")) + '">' +
      a.map(function (x) { return "<li>" + esc(t(x)) + "</li>"; }).join("") + "</ul>";
  }
  function telHref(p) { return "tel:" + String(p || "").replace(/[^+\d]/g, ""); }
  var EXT = ' rel="noopener" target="_blank"';
  var DL = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function render() {
    if (!content) return;
    var c = content, p = c.profile || {}, k = c.contact || {};
    var cv = lang === "en" && p.cvEn ? p.cvEn : p.cv; // English CV on the English page
    var h = "";

    // Hero
    h += '<section class="hero" id="top"><div class="wrap hero-grid"><div class="hero-text">';
    if (has(p.status)) h += '<p class="status"><span class="dot" aria-hidden="true"></span><span>' + esc(t(p.status)) + "</span></p>";
    h += "<h1>" + esc(p.firstName) + "<br />" + esc(p.lastName) + "</h1>";
    if (has(p.role)) h += '<p class="role">' + esc(t(p.role)) + "</p>";
    if (has(p.lead)) h += '<p class="lead">' + esc(t(p.lead)) + "</p>";
    if (has(p.seeking)) h += '<p class="seeking">' + esc(t(p.seeking)) + "</p>";
    h += '<div class="cta">';
    if (cv) h += '<a class="btn btn-primary" href="' + esc(cv) + '" download>' + DL + "<span>" + esc(u("cv")) + "</span></a>";
    h += '<a class="btn btn-ghost" href="#contact">' + esc(u("getInTouch")) + "</a></div>";
    h += '<ul class="social" aria-label="' + esc(u("profiles")) + '">';
    if (k.linkedin) h += '<li><a href="' + esc(k.linkedin) + '"' + EXT + ">LinkedIn</a></li>";
    if (k.github) h += '<li><a href="' + esc(k.github) + '"' + EXT + ">GitHub</a></li>";
    if (k.email) h += '<li><a href="mailto:' + esc(k.email) + '">' + esc(k.email) + "</a></li>";
    h += "</ul></div>";
    if (p.photo) h += '<figure class="hero-photo"><img src="' + esc(p.photo) + '" width="640" height="960" alt="' + esc(t(p.photoAlt)) + '" fetchpriority="high" /></figure>';
    h += "</div></section>";

    // Facts
    var facts = list(c.facts);
    if (facts.length) {
      h += '<section class="facts" aria-label="' + esc(u("facts")) + '"><div class="wrap facts-grid">';
      facts.forEach(function (f) { h += '<div class="fact"><strong>' + esc(t(f.title)) + "</strong><span>" + esc(t(f.text)) + "</span></div>"; });
      h += "</div></section>";
    }

    // Experience
    h += '<section class="section" id="experience" aria-labelledby="h-exp"><div class="wrap"><h2 id="h-exp">' + esc(u("experience")) + '</h2><ol class="timeline">';
    list(c.experience).forEach(function (e) {
      h += '<li class="job"><div class="job-head"><div><h3>' + esc(t(e.title)) + "</h3>";
      if (has(e.org)) h += '<p class="org">' + esc(t(e.org)) + "</p>";
      h += '</div><p class="when">' + esc(t(e.when)) + "</p></div>";
      var b = list(e.bullets).filter(has);
      if (b.length) h += '<ul class="bullets">' + b.map(function (x) { return "<li>" + esc(t(x)) + "</li>"; }).join("") + "</ul>";
      if (e.quote) h += '<blockquote class="quote"><p lang="de">' + esc(e.quote) + "</p>" + (has(e.quoteCaption) ? "<footer>" + esc(t(e.quoteCaption)) + "</footer>" : "") + "</blockquote>";
      if (has(e.note)) h += '<p class="note">' + esc(t(e.note)) + "</p>";
      h += tags(e.tags) + "</li>";
    });
    h += "</ol></div></section>";

    // Projects
    h += '<section class="section alt" id="projects" aria-labelledby="h-proj"><div class="wrap"><h2 id="h-proj">' + esc(u("projects")) + '</h2><div class="projects">';
    list(c.projects).forEach(function (pr) {
      var style = pr.imageStyle === "phone" ? "phone" : "cover";
      h += '<article class="project">';
      h += '<div class="project-media media-' + style + '" style="--pbg:' + esc(pr.imageBg || "#1d4ed8") + '">';
      if (pr.image) h += '<img src="' + esc(pr.image) + '" loading="lazy" alt="' + esc(t(pr.imageAlt)) + '" />';
      h += '</div><div class="project-body">';
      h += '<p class="project-meta">' + esc(t(pr.kind)) + (pr.year ? " · " + esc(pr.year) : "") + "</p>";
      h += "<h3>" + esc(t(pr.title)) + "</h3>";
      if (has(pr.desc)) h += "<p>" + esc(t(pr.desc)) + "</p>";
      h += tags(pr.tags);
      if (pr.link) h += '<p class="project-links"><a class="link-arrow" href="' + esc(pr.link) + '"' + EXT + ">" + esc(t(pr.linkLabel) || pr.link) + "</a></p>";
      h += "</div></article>";
    });
    h += "</div>";
    if (k.github) h += '<p class="more">' + esc(u("moreCode")) + ' <a href="' + esc(k.github) + '"' + EXT + ">" + esc(k.github.replace(/^https?:\/\//, "")) + "</a></p>";
    h += "</div></section>";

    // Skills + languages
    h += '<section class="section" id="skills" aria-labelledby="h-skills"><div class="wrap"><h2 id="h-skills">' + esc(u("skills")) + '</h2><div class="skills">';
    list(c.skills).forEach(function (s) {
      h += '<div class="skill-card"><h3>' + esc(t(s.name)) + "</h3>" + tags(s.items) + "</div>";
    });
    var langs = list(c.languages);
    if (langs.length) {
      h += '<div class="skill-card"><h3>' + esc(u("languages")) + '</h3><dl class="langs">';
      langs.forEach(function (l) { h += "<div><dt>" + esc(t(l.name)) + "</dt><dd>" + esc(t(l.level)) + "</dd></div>"; });
      h += "</dl></div>";
    }
    h += "</div></div></section>";

    // Education
    h += '<section class="section alt" id="education" aria-labelledby="h-edu"><div class="wrap"><h2 id="h-edu">' + esc(u("education")) + '</h2><ol class="edu">';
    list(c.education).forEach(function (e) {
      h += '<li><p class="when">' + esc(t(e.when)) + "</p><div><h3>" + esc(t(e.title)) + "</h3>" + (has(e.org) ? '<p class="org">' + esc(t(e.org)) + "</p>" : "") + "</div></li>";
    });
    h += "</ol></div></section>";

    // Contact
    h += '<section class="section contact" id="contact" aria-labelledby="h-contact"><div class="wrap contact-inner"><div>';
    h += '<h2 id="h-contact">' + esc(u("contactTitle")) + "</h2>";
    if (has(k.lead)) h += '<p class="lead">' + esc(t(k.lead)) + "</p>";
    h += '<div class="cta">';
    if (k.email) h += '<a class="btn btn-primary" href="mailto:' + esc(k.email) + '">' + esc(u("writeEmail")) + "</a>";
    if (cv) h += '<a class="btn btn-ghost" href="' + esc(cv) + '" download>' + esc(u("cv")) + "</a>";
    h += '</div></div><dl class="contact-list">';
    if (k.email) h += "<div><dt>" + esc(u("email")) + '</dt><dd><a href="mailto:' + esc(k.email) + '">' + esc(k.email) + "</a></dd></div>";
    if (k.phone) h += "<div><dt>" + esc(u("phone")) + '</dt><dd><a href="' + esc(telHref(k.phone)) + '">' + esc(k.phone) + "</a></dd></div>";
    if (k.linkedin) h += '<div><dt>LinkedIn</dt><dd><a href="' + esc(k.linkedin) + '"' + EXT + ">" + esc(k.linkedinLabel || "LinkedIn") + "</a></dd></div>";
    if (k.github) h += '<div><dt>GitHub</dt><dd><a href="' + esc(k.github) + '"' + EXT + ">" + esc(k.githubLabel || "GitHub") + "</a></dd></div>";
    if (has(k.location)) h += "<div><dt>" + esc(u("location")) + "</dt><dd>" + esc(t(k.location)) + "</dd></div>";
    h += "</dl></div></section>";

    main.innerHTML = h;

    document.getElementById("footer").innerHTML = "<p>© " + new Date().getFullYear() + " " + esc(p.firstName) + " " + esc(p.lastName) +
      (p.cv || p.cvEn ? " · " + esc(u("footerCv")) + ": " + [p.cvEn ? '<a href="' + esc(p.cvEn) + '" download hreflang="en">English</a>' : "", p.cv ? '<a href="' + esc(p.cv) + '" download hreflang="de">Deutsch</a>' : ""].filter(Boolean).join(" · ") : "") + "</p>";
    var bn = document.getElementById("brand-name");
    if (bn && p.shortName) bn.textContent = p.shortName;

    // Static interface texts
    root.lang = lang;
    document.title = META[lang];
    document.querySelectorAll("[data-ui]").forEach(function (el) { el.textContent = u(el.dataset.ui); });
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    observeSections();
  }

  // Language
  function initialLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "de" || q === "en") return q;
    try { var s = localStorage.getItem("lang"); if (s === "de" || s === "en") return s; } catch (e) {}
    return (navigator.language || "").toLowerCase().indexOf("de") === 0 ? "de" : "en";
  }
  lang = initialLang();
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.dataset.lang;
      if (!isPreview) { try { localStorage.setItem("lang", lang); } catch (e) {} }
      render();
    });
  });

  // Theme: light by default, dark only when chosen
  var themeBtn = document.querySelector(".theme-btn");
  function setTheme(dark, save) {
    if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
    themeBtn.setAttribute("aria-pressed", String(dark));
    if (save) { try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {} }
  }
  setTheme(root.dataset.theme === "dark", false);
  themeBtn.addEventListener("click", function () { setTheme(root.dataset.theme !== "dark", true); });

  // Mobile menu
  var nav = document.getElementById("nav");
  var menuBtn = document.querySelector(".menu-btn");
  function setMenu(open) { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", String(open)); }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Highlight the section in view
  var io = null;
  function observeSections() {
    if (!("IntersectionObserver" in window)) return;
    if (io) io.disconnect();
    var links = {};
    nav.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (a && en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
          a.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Live preview from the editor
  if (isPreview) {
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.type === "portfolio-scroll") {
        var target = document.getElementById(e.data.id);
        if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - (e.data.id === "top" ? 200 : 64), behavior: "smooth" });
        return;
      }
      if (e.data.type !== "portfolio-content") return;
      var y = window.scrollY;
      content = e.data.content;
      if (e.data.lang) lang = e.data.lang;
      if (typeof e.data.dark === "boolean") setTheme(e.data.dark, false);
      render();
      window.scrollTo(0, y);
    });
    if (window.parent !== window) window.parent.postMessage({ type: "portfolio-preview-ready" }, location.origin);
  }

  fetch("content.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (data) { if (!content) { content = data; render(); if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); } } })
    .catch(function () { /* keeps the <noscript>-style fallback empty; nothing else to do */ });
})();
