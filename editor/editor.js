/* Éditeur local du portfolio : modifie content.json avec un aperçu en direct. */
(function () {
  "use strict";

  // ---------- Description des champs ----------
  var I = function (key, label, hint) { return { key: key, type: "i18n", label: label, hint: hint }; };
  var IA = function (key, label, hint) { return { key: key, type: "i18nArea", label: label, hint: hint }; };
  var T = function (key, label, hint) { return { key: key, type: "text", label: label, hint: hint }; };
  var TAGS = function (key, label) { return { key: key, type: "tags", label: label, hint: "Une par ligne. Traduction différente : English | Deutsch" }; };
  var title = function (it) { return it && it.title ? it.title.en || it.title.de : ""; };

  var SECTIONS = [
    { key: "profile", tab: "Profil", type: "group",
      intro: "Le haut de la page : nom, photo, titre, présentation et CV.",
      fields: [
        T("firstName", "Prénom(s)"), T("lastName", "Nom(s)"),
        T("shortName", "Nom court", "Affiché à côté du logo en haut à gauche."),
        { key: "photo", type: "image", label: "Photo" },
        I("photoAlt", "Description de la photo", "Lue par les lecteurs d'écran (accessibilité)."),
        I("status", "Badge de disponibilité", "Ex. : Available now · Berlin"),
        I("role", "Titre"),
        IA("lead", "Présentation"),
        IA("seeking", "Postes recherchés"),
        { key: "cv", type: "file", label: "CV allemand – Lebenslauf (PDF)", accept: "application/pdf", hint: "Téléchargé depuis la version DE du site." },
        { key: "cvEn", type: "file", label: "CV anglais (PDF)", accept: "application/pdf", hint: "Téléchargé depuis la version EN du site. Vide = le CV allemand." }
      ] },
    { key: "facts", tab: "Points clés", type: "list", itemLabel: "Point clé", summary: title,
      intro: "La bande de 4 points sous l'en-tête. Idéalement 4 (ou 2).",
      fields: [I("title", "Titre"), I("text", "Détail")] },
    { key: "experience", tab: "Expérience", type: "list", itemLabel: "Expérience", summary: title, addFirst: true,
      intro: "Du plus récent au plus ancien. « + Ajouter » place la nouvelle expérience en haut.",
      fields: [
        I("title", "Poste"), I("org", "Entreprise · lieu"), I("when", "Période", "Ex. : Nov 2025 – present / seit Nov. 2025"),
        { key: "bullets", type: "list", label: "Missions", itemLabel: "Mission", item: { type: "i18nArea" } },
        T("quote", "Citation (optionnelle)", "Ex. : une phrase de ton Zeugnis, laissée en allemand."),
        I("quoteCaption", "Source de la citation"),
        IA("note", "Remarque (optionnelle)"),
        TAGS("tags", "Technos / mots-clés")
      ] },
    { key: "projects", tab: "Projets", type: "list", itemLabel: "Projet", summary: title, addFirst: true,
      intro: "Chaque projet : une image, une description, les technos et un lien.",
      fields: [
        I("title", "Nom du projet"), I("kind", "Type", "Ex. : Personal project / Eigenes Projekt"), T("year", "Année"),
        IA("desc", "Description"), TAGS("tags", "Technos"),
        { key: "image", type: "image", label: "Image ou capture d'écran" },
        I("imageAlt", "Description de l'image"),
        { key: "imageStyle", type: "select", label: "Affichage de l'image", options: [["cover", "Image pleine (capture web, illustration)"], ["phone", "Capture de téléphone sur fond coloré"]] },
        { key: "imageBg", type: "color", label: "Couleur de fond", def: "#1d4ed8" },
        { key: "link", type: "text", label: "Lien (URL)", input: "url" },
        I("linkLabel", "Texte du lien", "Ex. : View on Google Play")
      ] },
    { key: "skills", tab: "Compétences", type: "list", itemLabel: "Groupe", summary: function (it) { return it.name ? it.name.en : ""; },
      intro: "Les groupes de compétences. Pas de pourcentages : juste les outils maîtrisés.",
      fields: [I("name", "Nom du groupe"), TAGS("items", "Compétences")] },
    { key: "languages", tab: "Langues", type: "list", itemLabel: "Langue", summary: function (it) { return it.name ? it.name.en : ""; },
      fields: [I("name", "Langue"), I("level", "Niveau")] },
    { key: "education", tab: "Formation", type: "list", itemLabel: "Formation", summary: title, addFirst: true,
      fields: [I("when", "Période"), I("title", "Diplôme"), I("org", "École · lieu")] },
    { key: "contact", tab: "Contact", type: "group",
      intro: "Coordonnées affichées en bas de page. L'adresse postale n'est volontairement pas affichée.",
      fields: [
        IA("lead", "Texte d'invitation"),
        { key: "email", type: "text", label: "E-mail", input: "email" }, T("phone", "Téléphone"),
        { key: "linkedin", type: "text", label: "LinkedIn (URL)", input: "url" }, T("linkedinLabel", "Texte du lien LinkedIn"),
        { key: "github", type: "text", label: "GitHub (URL)", input: "url" }, T("githubLabel", "Texte du lien GitHub"),
        I("location", "Ville")
      ] }
  ];

  // ---------- État ----------
  var content = null, savedText = "", dirHandle = null;
  var activeTab = 0, openItems = {}, pv = { lang: "en", dark: false };
  var $ = function (s) { return document.querySelector(s); };
  var form = $("#form"), statusEl = $("#status"), frame = $("#frame");
  var DRAFT = "portfolio-editor-draft";

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  var uid = 0;
  function nid() { return "f" + (++uid); }

  function emptyFor(def) {
    switch (def.type) {
      case "i18n": case "i18nArea": return { en: "", de: "" };
      case "tags": case "list": return [];
      case "select": return def.options[0][0];
      case "color": return def.def || "#1d4ed8";
      case "group": var o = {}; def.fields.forEach(function (f) { o[f.key] = emptyFor(f); }); return o;
      default: return "";
    }
  }
  function newItem(def) {
    if (def.item) return emptyFor(def.item);
    var o = {}; def.fields.forEach(function (f) { o[f.key] = emptyFor(f); }); return o;
  }

  // ---------- Statut, brouillon, aperçu ----------
  function isDirty() { return JSON.stringify(content, null, 2) + "\n" !== savedText; }
  function setStatus(text, cls) { statusEl.textContent = text; statusEl.className = "status " + (cls || ""); }
  function refreshStatus() {
    if (isDirty()) setStatus("● Modifications non enregistrées" + (dirHandle ? "" : " · dossier pas encore relié"), "dirty");
    else setStatus(dirHandle ? "Tout est enregistré · dossier relié : " + dirHandle.name : "Tout est enregistré · relie le dossier pour pouvoir enregistrer", "");
  }
  var pvTimer = null;
  function changed() {
    try {
      if (isDirty()) localStorage.setItem(DRAFT, JSON.stringify({ base: savedText, content: content }));
      else localStorage.removeItem(DRAFT);
    } catch (e) {}
    refreshStatus();
    clearTimeout(pvTimer);
    pvTimer = setTimeout(sendPreview, 120);
  }
  function sendPreview() {
    if (!content || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: "portfolio-content", content: content, lang: pv.lang, dark: pv.dark }, location.origin);
  }
  window.addEventListener("message", function (e) {
    if (e.origin === location.origin && e.data && e.data.type === "portfolio-preview-ready") sendPreview();
  });

  // ---------- Champs ----------
  function fieldWrap(def, control, forId) {
    var lab = el(forId ? "label" : "div", forId ? { "for": forId } : { "class": "label" }, [def.label || "", def.hint ? el("span", { "class": "hint", text: def.hint }) : null]);
    return el("div", { "class": "field" }, [lab, control]);
  }

  function renderField(def, obj, key, onChange) {
    var val = obj[key], id = nid();
    var commit = function (v) { obj[key] = v; changed(); if (onChange) onChange(); };

    if (def.type === "text") {
      var inp = el("input", { type: def.input || "text", id: id, value: val || "", spellcheck: def.input ? "false" : "true",
        oninput: function () { commit(inp.value); } });
      return fieldWrap(def, inp, id);
    }
    if (def.type === "i18n" || def.type === "i18nArea") {
      if (!val || typeof val !== "object") { val = obj[key] = { en: typeof val === "string" ? val : "", de: "" }; }
      var box = el("div", { "class": "i18n" });
      var rows = {};
      ["en", "de"].forEach(function (l) {
        var cid = id + l;
        var c = def.type === "i18n"
          ? el("input", { type: "text", id: cid, value: val[l] || "", lang: l })
          : el("textarea", { id: cid, rows: "3", lang: l });
        if (c.tagName === "TEXTAREA") c.value = val[l] || "";
        c.addEventListener("input", function () { val[l] = c.value; markMissing(); changed(); if (onChange) onChange(); });
        rows[l] = el("div", { "class": "row" }, [el("label", { "for": cid, "class": "flag", text: l.toUpperCase(), title: l === "en" ? "Anglais" : "Allemand" }), c]);
        box.appendChild(rows[l]);
      });
      function markMissing() { rows.de.classList.toggle("missing", !!(val.en || "").trim() && !(val.de || "").trim()); }
      markMissing();
      return fieldWrap(def, box, id + "en");
    }
    if (def.type === "tags") {
      var ta = el("textarea", { id: id, rows: String(Math.max(3, (val || []).length + 1)) });
      ta.value = (val || []).join("\n");
      ta.addEventListener("input", function () {
        commit(ta.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean));
      });
      return fieldWrap(def, ta, id);
    }
    if (def.type === "select") {
      var sel = el("select", { id: id, onchange: function () { commit(sel.value); } },
        def.options.map(function (o) { return el("option", { value: o[0], selected: o[0] === val, text: o[1] }); }));
      return fieldWrap(def, sel, id);
    }
    if (def.type === "color") {
      var col = el("input", { type: "color", id: id, value: val || def.def });
      var hex = el("input", { type: "text", value: val || def.def, "aria-label": "Code couleur", style: "max-width:110px" });
      col.addEventListener("input", function () { hex.value = col.value; commit(col.value); });
      hex.addEventListener("input", function () { if (/^#[0-9a-f]{6}$/i.test(hex.value)) { col.value = hex.value; commit(hex.value); } });
      return fieldWrap(def, el("div", { "class": "color-row" }, [col, hex]), id);
    }
    if (def.type === "image" || def.type === "file") {
      var isImg = def.type === "image";
      var thumb = isImg ? el("img", { alt: "", src: val ? "../" + val : "" }) : null;
      var path = el("input", { type: "text", id: id, value: val || "", spellcheck: "false" });
      path.addEventListener("input", function () { commit(path.value); if (thumb) thumb.src = "../" + path.value; });
      var picker = el("input", { type: "file", accept: def.accept || "image/*", hidden: true });
      picker.addEventListener("change", function () {
        var f = picker.files[0]; if (!f) return;
        writeAsset(f, isImg ? "img" : "").then(function (p) {
          path.value = p; commit(p);
          if (thumb) thumb.src = "../" + p + "?t=" + Date.now();
          setTimeout(sendPreview, 200);
        }).catch(function (err) { alert(err.message); });
        picker.value = "";
      });
      var btn = el("button", { type: "button", "class": "btn btn-small", text: isImg ? "Choisir une image…" : "Choisir un fichier…", onclick: function () { picker.click(); } });
      var grow = el("div", { "class": "grow" }, [path, el("div", null, [btn, picker])]);
      return fieldWrap(def, el("div", { "class": "img-row" }, [thumb, grow]), id);
    }
    if (def.type === "list") return renderSubList(def, obj, key);
    return null;
  }

  function moveBtns(arr, i, rerender) {
    function mv(d) { return function (e) { e.preventDefault(); e.stopPropagation(); var j = i + d; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; changed(); rerender(); }; }
    return [
      el("button", { type: "button", "class": "btn-icon", title: "Monter", "aria-label": "Monter", disabled: i === 0, onclick: mv(-1), text: "↑" }),
      el("button", { type: "button", "class": "btn-icon", title: "Descendre", "aria-label": "Descendre", disabled: i === arr.length - 1, onclick: mv(1), text: "↓" })
    ];
  }

  // Petite liste à l'intérieur d'un élément (ex. missions)
  function renderSubList(def, obj, key) {
    if (!Array.isArray(obj[key])) obj[key] = [];
    var arr = obj[key];
    var box = el("div", { "class": "sub-list" });
    function draw() {
      box.innerHTML = "";
      arr.forEach(function (v, i) {
        var holder = { v: v };
        var f = renderField({ type: def.item.type, label: def.itemLabel + " " + (i + 1) }, holder, "v", function () { arr[i] = holder.v; });
        var del = el("button", { type: "button", "class": "btn-icon danger", title: "Supprimer", "aria-label": "Supprimer", text: "🗑",
          onclick: function () { arr.splice(i, 1); changed(); draw(); } });
        box.appendChild(el("div", { "class": "entry" }, [f, el("div", { "class": "tools" }, moveBtns(arr, i, draw).concat([del]))]));
      });
      box.appendChild(el("button", { type: "button", "class": "btn btn-add btn-small", text: "+ Ajouter : " + def.itemLabel.toLowerCase(),
        onclick: function () { arr.push(emptyFor(def.item)); changed(); draw(); var es = box.querySelectorAll(".entry"); var f = es.length && es[es.length - 1].querySelector("textarea, input"); if (f) f.focus(); } }));
    }
    draw();
    return fieldWrap({ label: def.label }, box);
  }

  var ANCHORS = { profile: "top", facts: "top", experience: "experience", projects: "projects", skills: "skills", languages: "skills", education: "education", contact: "contact" };
  function scrollPreview() {
    if (frame.contentWindow) frame.contentWindow.postMessage({ type: "portfolio-scroll", id: ANCHORS[SECTIONS[activeTab].key] }, location.origin);
  }

  // ---------- Sections ----------
  function renderTabs() {
    var tabs = $("#tabs"); tabs.innerHTML = "";
    SECTIONS.forEach(function (s, i) {
      tabs.appendChild(el("button", { type: "button", role: "tab", "aria-selected": String(i === activeTab), text: s.tab,
        onclick: function () { activeTab = i; renderTabs(); renderForm(); form.scrollTop = 0; scrollPreview(); } }));
    });
  }

  function renderForm(flashIndex) {
    form.innerHTML = "";
    var s = SECTIONS[activeTab];
    if (s.intro) form.appendChild(el("p", { "class": "section-intro", text: s.intro }));
    if (s.type === "group") {
      if (!content[s.key]) content[s.key] = emptyFor(s);
      s.fields.forEach(function (f) { form.appendChild(renderField(f, content[s.key], f.key)); });
      return;
    }
    if (!Array.isArray(content[s.key])) content[s.key] = [];
    var arr = content[s.key];
    var open = openItems[s.key] || (openItems[s.key] = {});
    arr.forEach(function (item, i) {
      var label = function () { return s.summary(item) || "(" + s.itemLabel + " sans titre)"; };
      var titleEl = el("span", { "class": "title", text: label() });
      var del = el("button", { type: "button", "class": "btn-icon danger", title: "Supprimer", "aria-label": "Supprimer", text: "🗑",
        onclick: function (e) {
          e.preventDefault(); e.stopPropagation();
          if (!confirm("Supprimer « " + label() + " » ?")) return;
          arr.splice(i, 1); openItems[s.key] = {}; changed(); renderForm();
        } });
      var details = el("details", { "class": "item" + (i === flashIndex ? " flash" : ""), open: !!open[i] }, [
        el("summary", null, [titleEl, el("span", { "class": "tools" }, moveBtns(arr, i, function () { openItems[s.key] = {}; renderForm(); }).concat([del]))])
      ]);
      details.addEventListener("toggle", function () { open[i] = details.open; });
      var body = el("div", { "class": "item-body" });
      s.fields.forEach(function (f) { body.appendChild(renderField(f, item, f.key, function () { titleEl.textContent = label(); })); });
      details.appendChild(body);
      form.appendChild(details);
    });
    form.appendChild(el("button", { type: "button", "class": "btn btn-add", text: "+ Ajouter : " + s.itemLabel.toLowerCase(),
      onclick: function () {
        var idx = s.addFirst ? 0 : arr.length;
        arr.splice(idx, 0, newItem(s));
        openItems[s.key] = {}; openItems[s.key][idx] = true;
        changed(); renderForm(idx);
        var d = form.querySelectorAll("details.item")[idx];
        if (d) { d.scrollIntoView({ block: "nearest" }); var f = d.querySelector("input, textarea"); if (f) f.focus(); }
      } }));
  }

  // ---------- Dossier du site (lecture/écriture) ----------
  function idb(mode, fn) {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("portfolio-editor", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var tx = r.result.transaction("kv", mode), q = fn(tx.objectStore("kv"));
        tx.oncomplete = function () { res(q && q.result); }; tx.onerror = function () { rej(tx.error); };
      };
    });
  }
  function canUseFolder() { return "showDirectoryPicker" in window; }

  function pickFolder() {
    if (!canUseFolder()) { alert("Ton navigateur ne permet pas d'enregistrer directement. Ouvre l'éditeur dans Chrome ou Edge, ou utilise « Enregistrer » pour télécharger content.json."); return Promise.resolve(null); }
    return window.showDirectoryPicker({ id: "portfolio", mode: "readwrite" }).then(function (h) {
      return h.getFileHandle("content.json").then(function () { return h.getFileHandle("index.html"); }).then(function () {
        dirHandle = h; idb("readwrite", function (s) { return s.put(h, "dir"); }).catch(function () {});
        refreshStatus(); return h;
      }, function () {
        alert("Ce dossier ne contient pas le site (content.json introuvable). Choisis le dossier Documents\\portfolio.");
        return null;
      });
    }).catch(function () { return null; });
  }
  function ensureFolder() {
    if (dirHandle) {
      return dirHandle.queryPermission({ mode: "readwrite" }).then(function (p) {
        return p === "granted" ? p : dirHandle.requestPermission({ mode: "readwrite" });
      }).then(function (p) { return p === "granted" ? dirHandle : pickFolder(); });
    }
    return pickFolder();
  }
  function writeFile(dir, name, data) {
    return dir.getFileHandle(name, { create: true }).then(function (fh) { return fh.createWritable(); })
      .then(function (w) { return w.write(data).then(function () { return w.close(); }); });
  }
  function safeName(n) {
    var dot = n.lastIndexOf("."), ext = dot > 0 ? n.slice(dot).toLowerCase() : "";
    var base = (dot > 0 ? n.slice(0, dot) : n).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fichier";
    return base + ext;
  }
  function writeAsset(file, sub) {
    if (file.size > 3 * 1024 * 1024 && !confirm("Ce fichier fait " + (file.size / 1048576).toFixed(1) + " Mo : le site sera plus lent. Le garder quand même ?")) return Promise.reject(new Error("Ajout annulé."));
    return ensureFolder().then(function (dir) {
      if (!dir) throw new Error("Relie d'abord le dossier du site pour pouvoir ajouter des fichiers.");
      var name = safeName(file.name);
      var target = sub ? dir.getDirectoryHandle(sub, { create: true }) : Promise.resolve(dir);
      return target.then(function (d) { return writeFile(d, name, file); }).then(function () { return (sub ? sub + "/" : "") + name; });
    });
  }

  function save() {
    var text = JSON.stringify(content, null, 2) + "\n";
    if (!canUseFolder()) {
      var a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "application/json" })), download: "content.json" });
      document.body.appendChild(a); a.click(); a.remove();
      setStatus("content.json téléchargé : remplace celui du dossier portfolio.", "ok");
      return;
    }
    ensureFolder().then(function (dir) {
      if (!dir) { refreshStatus(); return; }
      return writeFile(dir, "content.json", text).then(function () {
        savedText = text;
        try { localStorage.removeItem(DRAFT); } catch (e) {}
        var t = new Date();
        setStatus("✓ Enregistré à " + t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + " dans " + dir.name + "/content.json", "ok");
      });
    }).catch(function (err) { setStatus("Erreur à l'enregistrement : " + err.message, "err"); });
  }

  // ---------- Démarrage ----------
  $("#btn-save").addEventListener("click", save);
  $("#btn-folder").addEventListener("click", function () { pickFolder(); });
  $("#btn-reset").addEventListener("click", function () {
    if (!isDirty()) return;
    if (!confirm("Revenir à la dernière version enregistrée ? Les modifications en cours seront perdues.")) return;
    content = JSON.parse(savedText); try { localStorage.removeItem(DRAFT); } catch (e) {}
    renderForm(); changed();
  });
  $("#btn-help").addEventListener("click", function () {
    var h = $("#help"); h.hidden = !h.hidden; this.setAttribute("aria-expanded", String(!h.hidden));
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
  });
  window.addEventListener("beforeunload", function (e) { if (content && isDirty()) { e.preventDefault(); e.returnValue = ""; } });

  function seg(attr, fn) {
    document.querySelectorAll("[" + attr + "]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("[" + attr + "]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        fn(b.getAttribute(attr));
      });
    });
  }
  seg("data-plang", function (v) { pv.lang = v; sendPreview(); });
  seg("data-ptheme", function (v) { pv.dark = v === "dark"; sendPreview(); });
  seg("data-pview", function (v) { $("#frame-wrap").classList.toggle("mobile", v === "mobile"); });

  if (canUseFolder()) {
    idb("readonly", function (s) { return s.get("dir"); }).then(function (h) {
      if (!h) return;
      dirHandle = h;
      return h.queryPermission({ mode: "readwrite" });
    }).catch(function () {}).then(refreshStatusIfLoaded);
  }
  function refreshStatusIfLoaded() { if (content) refreshStatus(); }

  fetch("../content.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("content.json introuvable (" + r.status + ")");
    return r.text();
  }).then(function (text) {
    content = JSON.parse(text);
    savedText = JSON.stringify(content, null, 2) + "\n";
    var draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch (e) {}
    if (draft && draft.content) {
      if (draft.base === savedText || confirm("Tu as des modifications non enregistrées d'une session précédente, mais le fichier a changé depuis. Les restaurer quand même ?")) {
        content = draft.content;
      } else { try { localStorage.removeItem(DRAFT); } catch (e) {} }
    }
    renderTabs(); renderForm(); changed();
  }).catch(function (err) {
    setStatus("Impossible de charger le contenu : " + err.message + ". Lance l'éditeur avec « Modifier le portfolio.cmd ».", "err");
  });
})();
