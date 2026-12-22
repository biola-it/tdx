/* Biola IT portal: page enhancements for the baseline design (baseline/portal.css).
 * Loaded by a plain <script> tag in TDX's Client HTML Header, after biola-scripts.js. Its exact address
 * has to be on TDX's Script Sources allowlist, or TDX removes the tag. It brings in portal.css itself.
 * It also works if it is added later by another script, but then the page can be seen changing.
 * Plain JavaScript, no jQuery. Every step is optional: if one fails, the page still works and the CSS
 * has a fallback look. It only adds elements or moves static ones; it never changes TDX's forms.
 *
 * What it does:
 *  0. Before the page is drawn: brings in the style sheet so that the page waits for it, holds back the
 *     menu row and the page body until steps 1 to 6 are done (2.5 seconds at most) so nothing is seen
 *     moving, and loads Proxima Nova without blank text.
 *  1. Brand: puts the site name next to the logo, and shows the logo on phones (TDX shows text only).
 *  2. Header: turns the Get help button into a real link (today it is a link wrapped in a button).
 *  3. Menu: adds My Tickets and Biola IT Status where biola-scripts.js misses them (the search page).
 *  4. Page title band: breadcrumb, title, description and tags in one band across the top of the page.
 *  5. Articles and services: the right-hand column. Groups a service's request buttons, shortens long
 *     lists to five rows with a "Show all" button, gives articles an "On this page" card built from
 *     their headings, and decides what stays in view while the page scrolls: all of the column if it
 *     fits in the window; otherwise nothing, except "On this page" on an article (STICK). Related Articles,
 *     Related Services and Attachments stay in the column (RELATED = "side") or move below the
 *     article (RELATED = "below").
 *  6. Accordions: makes TDX's accordion headings reachable and usable from the keyboard.
 *  7. Editing pages: loads the design into TDX's editor frame, so an author edits an article or a
 *     service looking as it will be published. Nothing is added to what gets saved.
 */
(function () {
  "use strict";
  if (window.buPortal) return;
  window.buPortal = { version: "0.11" };

  var d = document;
  var SITE_NAME = "IT Services";
  /* Where Related Articles, Related Services and Attachments go on article pages:
     "side" = in the right-hand column under "On this page" (the column stays in view while you scroll)
     "below" = under the article. The mockup viewer can override this to compare the two. */
  var RELATED = (window.buPortalOptions && window.buPortalOptions.related) || "side";
  /* What to do with the styling authors typed into articles and services (grey boxes, indents, their
     own fonts, sizes and colours, bordered tables):
     "tidy"     = replace it with the design's (portal.css, section 9b). No article needs editing.
     "authored" = leave it exactly as written. The mockup viewer can override this to compare the two. */
  var CONTENT = (window.buPortalOptions && window.buPortalOptions.content) || "tidy";
  /* What stays in view on an article whose right-hand column is taller than the window. (A column that
     fits always stays in view, whole.)
     "toc"     = "On this page" stays and the rest of the column scrolls away under it
     "nothing" = nothing stays: the column scrolls with the page, as it does on a service
     "all"     = the whole column stays and scrolls inside itself
     The mockup viewer can override this to compare the three. */
  var STICK = (window.buPortalOptions && window.buPortalOptions.stick) || "toc";

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function visible(n) { return !!(n && n.getClientRects().length); }
  function run(name, fn) { try { return fn(); } catch (e) { if (window.console) console.warn("portal.js: " + name, e); } }

  /* 0. Before the page is drawn. When this file comes from a <script> tag in the header, it runs
     while the browser is still reading the page, before anything below the header is on screen. */
  var html = d.documentElement, me = d.currentScript;
  if (CONTENT === "authored") html.classList.add("bx-authored");
  var early = d.readyState === "loading" && !!me && !me.async && !me.defer;

  /* The style sheet. TDX's header box keeps nothing but <script> tags from allowed addresses (it
     removes <link> and <style>), so the style sheet can't be linked there. This script brings it in
     instead, from the folder this script itself came from. While the page is still being read, the
     link is written straight into the page, which makes the browser wait for the style sheet before
     drawing anything below it, so the page is never seen in TDX's own look first. */
  function styleSheet() {
    if ($('link[rel="stylesheet"][href*="portal.css"], [data-bx-css]') || !me || !/portal\.js/.test(me.src || "")) return;
    var href = me.src.replace(/portal\.js/, "portal.css");
    if (early) d.write('<link rel="stylesheet" href="' + href + '">');
    else { var l = d.createElement("link"); l.rel = "stylesheet"; l.href = href; d.head.appendChild(l); }
  }
  run("styleSheet", styleSheet);
  function show() { html.classList.remove("bx-wait"); }
  if (early) { html.classList.add("bx-wait"); setTimeout(show, 2500); }   // CSS hides the menu row and page body while this is set

  /* Proxima Nova comes from Biola's Adobe Fonts kit. Adobe's kit shows blank text while a font file is
     on its way, so the page starts in a system font sized to match (portal.css) and switches when the
     files have arrived (.bx-fonts). Once they are in the browser's cache, later pages wait for the
     kit's small style sheet instead and are drawn in Proxima Nova from the start. The page never
     waits on Adobe for a font it doesn't already have. */
  var KIT = "https://use.typekit.net/riq0fcm.css";
  function fonts() {
    var have = false;
    try { have = sessionStorage.getItem("bxFonts") === "1"; } catch (e) {}
    function ready() { html.classList.add("bx-fonts"); try { sessionStorage.setItem("bxFonts", "1"); } catch (e) {} }
    if ($('link[href*="use.typekit.net"]')) return ready();             // the page already loads the kit
    if (have && early) { d.write('<link rel="stylesheet" href="' + KIT + '">'); return ready(); }
    var link = el("link"); link.rel = "stylesheet"; link.href = KIT;
    link.onload = function () {
      if (!d.fonts || !d.fonts.load) return ready();
      Promise.all(["400", "600", "700", "800"].map(function (w) { return d.fonts.load(w + ' 1em "proxima-nova"'); })).then(ready, function () {});
    };
    d.head.appendChild(link);
  }
  run("fonts", fonts);

  function homeUrl() { var a = $("#collapseMe > li > a"); return a ? a.href : "/"; }
  function portalRoot() { var m = /^(.*\/Portal\/)/.exec(homeUrl()); return m ? m[1] : "/"; }

  /* 1. Brand */
  function brand() {
    var logo = $("#divLogo"), home = homeUrl();
    if (logo && !$(".bx-site", logo)) {
      var name = el("a", "bx-site", SITE_NAME); name.href = home; logo.appendChild(name);
    }
    var mobile = $(".navbar-header .navbar-brand"), img = $("#divLogo img");
    if (mobile && img && !$("img", mobile)) {
      var i = d.createElement("img"); i.src = img.src; i.alt = "Biola University";
      mobile.textContent = ""; mobile.appendChild(i); mobile.appendChild(el("span", "bx-site-mobile", SITE_NAME));
      mobile.href = home;
    }
  }

  /* 2. Get help as a real link. biola-scripts.js adds #bu-get-help about 2 seconds after load, so retry. */
  function helpLink() {
    var holder = $("#bu-get-help"), src = holder && $("a", holder);
    if (!src) return false;
    if (!src.classList.contains("bx-help")) {
      var a = el("a", "bx-help", src.textContent.trim()); a.href = src.href;
      holder.textContent = ""; holder.appendChild(a);
    }
    return true;
  }

  /* 3. Menu items biola-scripts.js misses on pages whose menu is not a <nav> (the search page) */
  function menuFix() {
    var ul = $("#collapseMe"); if (!ul) return;
    var have = $$("a", ul).map(function (a) { return a.textContent.trim(); });
    [["My Tickets", portalRoot() + "Requests/TicketRequests/"], ["Biola IT Status", "https://status.biola.edu/"]].forEach(function (item) {
      if (have.indexOf(item[0]) >= 0) return;
      var li = el("li", "themed tdbar-button-anchored"), a = el("a", "", item[0]); a.href = item[1];
      li.appendChild(a); ul.appendChild(li);
    });
  }

  /* 4. Page title band */
  function pageHead() {
    var content = $("#content");
    if (!content || $(".bx-pagehead") || $(".bx-hero")) return;
    var box = $(":scope > .container", content), h1 = $("h1", content);
    if (!box || !h1) return;
    // the page's own breadcrumb, not the small ones inside search results
    var bc = $$(".breadcrumb", content).filter(function (b) { return !b.closest(".search-result"); })[0];
    var bcBlock = bc && (bc.closest("nav") || bc);
    var parts = [bcBlock, h1, $("[id$='_divCategoryDescription']", content), $("[id$='_divTags']", content)].filter(Boolean);
    var emptied = parts.map(function (p) { return p.parentNode; });
    var head = el("div", "bx-pagehead");
    box.insertBefore(head, box.firstChild);
    parts.forEach(function (p) { head.appendChild(p); });
    emptied.forEach(function (o) {       // remove wrappers the move left empty, so they don't leave gaps
      while (o && o !== box && o !== content && !o.id && !o.children.length && !o.textContent.trim()) { var up = o.parentNode; o.remove(); o = up; }
    });
  }

  /* 5. Articles and services: the right-hand column.
     - Articles get an "On this page" list in .bx-pin. Services don't.
     - A service's request buttons are grouped at the top of the column. Up to three stay as buttons;
       four or more become a "Make a request" list.
     - Lists longer than CAP + 1 show CAP rows and a "Show all" button.
     - If the whole column fits in the window, all of it stays in view (.bx-rail-fits). If it doesn't,
       it scrolls with the page, except .bx-pin ("On this page" on an article), which stays.
     See the notes in portal.css, section 9. */
  var CAP = 5, MANY_REQUESTS = 4;
  function rail() {
    var main = $("#divMainContent"); if (!main) return;
    var articleBody = $("[id$='_divBody']", main);
    var body = articleBody || $("[id$='_divDescription']", main);
    if (!body) return;
    var row = main.parentNode, side = $(":scope > .col-md-4", row);
    if (!side) return;
    var panels = "[id$='_divKB'], [id$='_divRelatedServicesAndOfferings'], #divAttachments";
    if (STICK === "nothing") row.classList.add("bx-stick-nothing");

    if (RELATED === "below" && articleBody) {
      var after = el("section", "bx-after"); after.setAttribute("aria-label", "Related help");
      $$(panels, side).forEach(function (n) { after.appendChild(n); });
      if (after.children.length) {
        var fb = $("[id$='_divFeedback2']", main);
        if (fb) fb.parentNode.insertBefore(after, fb.nextSibling); else main.appendChild(after);
      }
    }

    var pin = el("div", "bx-pin");

    // a service's request buttons: plain links, each in a <span> with no id (the spans with ids hold
    // staff buttons such as Edit Service)
    var requests = $$(":scope > span:not([id])", side).filter(function (s) { return $(":scope > a.DetailAction", s); });
    var requestBox = null;
    if (requests.length) {
      var many = requests.length >= MANY_REQUESTS;
      requestBox = el("div", "bx-requests" + (many ? " bx-requests-many" : ""));
      if (many) requestBox.appendChild(el("h2", "bx-rail-title", "Make a request"));
      requests.forEach(function (s) { requestBox.appendChild(s); });
    }

    // "On this page", from the headings. Articles only: a service's page is about making the request,
    // and its description is shorter, so the list added clutter there without helping.
    var heads = !articleBody ? [] : $$("h2, h3", body).filter(function (h) {
      return visible(h) && h.textContent.trim().length > 1 && !h.closest(".accordion, .alert, table");
    });
    var links = {}, current = null, hasToc = heads.length >= 3;
    if (hasToc) {
      var nav = el("nav", "bx-toc"); nav.setAttribute("aria-label", "On this page");
      nav.appendChild(el("h2", "bx-toc-title", "On this page"));
      var ol = d.createElement("ol");
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "bx-section-" + (i + 1);
        var li = el("li", h.tagName === "H3" ? "bx-toc-sub" : "");
        var a = el("a", "", h.textContent.replace(/\s+/g, " ").trim().replace(/:$/, ""));
        a.setAttribute("href", "#" + h.id); links[h.id] = a;
        li.appendChild(a); ol.appendChild(li);
      });
      nav.appendChild(ol); pin.appendChild(nav);
    }
    if (pin.children.length) side.insertBefore(pin, side.firstChild); else pin = null;
    if (requestBox) side.insertBefore(requestBox, side.firstChild);

    // whichever box is scrolling on its own gets a fade over its last lines while there is more below
    function scrollers() { return [side, pin].filter(Boolean); }
    function hint() {
      scrollers().forEach(function (b) { b.classList.toggle("bx-more-below", b.scrollHeight - b.clientHeight - b.scrollTop > 8); });
    }

    // long lists: show the first few, with a button for the rest
    $$("[id$='_divKB'], [id$='_divRelatedServicesAndOfferings'], [id$='_divServiceOfferings']", row).forEach(function (panel) {
      var list = $(".panel-body", panel); if (!list) return;
      var rows = $$(":scope > div", list);
      if (rows.length <= CAP + 1) return;
      rows.slice(CAP).forEach(function (r) { r.classList.add("bx-extra"); });
      var more = el("button", "bx-show-all", "Show all " + rows.length);
      more.type = "button";                       // the page is one big form; a plain button would submit it
      more.setAttribute("aria-expanded", "false");
      list.classList.add("bx-capped"); list.appendChild(more);
      more.addEventListener("click", function () {
        var open = !list.classList.toggle("bx-capped");
        more.setAttribute("aria-expanded", String(open));
        more.textContent = open ? "Show fewer" : "Show all " + rows.length;
        if (!open && more.scrollIntoView) more.scrollIntoView({ block: "nearest" });
        hint();
      });
    });

    if (!$$(":scope > *", side).some(visible)) { row.classList.add("bx-solo"); return; }

    /* Does the whole column fit in the window? Measured at its natural height, so the answer doesn't
       depend on which way it is currently laid out. Checked on load and when the window changes, not
       when a reader opens a list: a column that is in view stays in view and scrolls inside itself. */
    function fit() {
      var kids = $$(":scope > *", side).filter(visible), fits = false;
      // Measure with "On this page" where the page puts it. While it is staying in view it sits lower
      // than that, which made the column look shorter than it is: widening the window part-way down
      // an article then switched a tall column to "all of it stays". Put back before anything is drawn.
      if (pin) pin.style.position = "static";
      if (kids.length && getComputedStyle(side).display !== "contents" && STICK === "all") fits = true;
      else if (kids.length && getComputedStyle(side).display !== "contents") {
        var first = kids[0] === pin ? pin.firstElementChild : kids[0];      // the pin starts with its own top padding
        var natural = kids[kids.length - 1].getBoundingClientRect().bottom - first.getBoundingClientRect().top;
        if (pin) natural += pin.scrollHeight - pin.clientHeight;
        var row2 = parseFloat(getComputedStyle(d.documentElement).getPropertyValue("--bx-row2")) || 56;
        fits = natural <= window.innerHeight - row2 - 44;                    // the same room the CSS gives the column
      }
      if (pin) pin.style.position = "";
      row.classList.toggle("bx-rail-fits", fits);
      hint(); lifted();
    }
    /* Is the rest of the column sliding under "On this page" right now? Then the card is drawn lifted
       off the page (.bx-stuck). Left where the page put it, the next box starts 4px below .bx-pin. */
    function lifted() {
      if (!pin) return;
      var next = pin.nextElementSibling, on = false;
      while (next && !visible(next)) next = next.nextElementSibling;
      if (next && getComputedStyle(pin).position === "sticky") on = next.getBoundingClientRect().top < pin.getBoundingClientRect().bottom + 2;
      pin.classList.toggle("bx-stuck", on);
    }
    scrollers().forEach(function (b) { b.addEventListener("scroll", hint, { passive: true }); });

    // mark the section being read: the last heading that has passed the top of the window
    var queued = false;
    function mark() {
      queued = false;
      var now = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) now = h; });
      // at the very end of the page the last section can't reach the top, so mark it there
      if (window.innerHeight + window.pageYOffset >= d.documentElement.scrollHeight - 2) now = heads[heads.length - 1];
      var link = links[now.id];
      if (link === current) return;
      if (current) current.removeAttribute("aria-current");
      current = link; current.setAttribute("aria-current", "true");
      // if a box is scrolling on its own, keep the marked line in view, unless the reader is using it
      scrollers().forEach(function (b) {
        if (b.scrollHeight <= b.clientHeight + 1 || b.matches(":hover, :focus-within")) return;
        var box = b.getBoundingClientRect(), l = link.getBoundingClientRect();
        if (l.top < box.top) b.scrollTop -= box.top - l.top + 12;
        else if (l.bottom > box.bottom) b.scrollTop += l.bottom - box.bottom + 12;
      });
    }
    if (hasToc) {
      window.addEventListener("scroll", function () {
        if (!queued) { queued = true; window.requestAnimationFrame(function () { mark(); lifted(); }); }
      }, { passive: true });
      mark();
    }

    var resizing = false;
    window.addEventListener("resize", function () {
      if (resizing) return; resizing = true;
      window.requestAnimationFrame(function () { resizing = false; fit(); });
    });
    window.addEventListener("load", fit);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    fit();
  }

  /* 6. Accordions. TDX's editor writes the heading as a plain <h5>, which a keyboard can't reach.
     Bootstrap (already on the page) still does the opening and closing; this only adds the keyboard. */
  function accordions() {
    $$(".accordion-trigger[data-toggle='collapse']").forEach(function (t) {
      if (t.hasAttribute("tabindex") || /^(A|BUTTON)$/.test(t.tagName)) return;
      var target = run("accordion target", function () { return $(t.getAttribute("data-target")); });
      t.setAttribute("role", "button"); t.setAttribute("tabindex", "0");
      // Bootstrap can't find this heading from its panel (the panel has no id), so it never tells
      // screen readers whether the panel is open. Keep that in step with the panel ourselves.
      var sync = function () { t.setAttribute("aria-expanded", String(!!(target && target.classList.contains("in")))); };
      sync();
      if (target && window.MutationObserver) new MutationObserver(sync).observe(target, { attributes: true, attributeFilter: ["class"] });
      t.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); t.click(); }
      });
    });
  }

  /* 7. Editing pages. Staff edit articles and services inside this same portal, in TDX's editor. The
     editor draws the text in a frame of its own with TDX's styles only, so an author would see the
     old look while editing and the new look once published. This loads the design's style sheet into
     that frame and marks its body, so the two match (portal.css, section 9d).
     It doesn't touch the article: the style sheet and the mark sit in the frame around the text, and
     TDX saves only the text. Only the article Body and service Long Description editors are dressed;
     editors on request forms and in comments are left alone. */
  function editors() {
    var CK = window.CKEDITOR;
    if (!CK || !CK.instances) return;
    // the design's style sheet: normally a link; in the sandbox trial it is written out in the page
    var sheet = $('link[rel="stylesheet"][href*="portal.css"], link[rel="stylesheet"][data-bx-css]');
    var written = sheet ? null : $("style[data-bx-css]");
    /* How wide an article is in this window: the page frame, less the right-hand column (304px) and
       the gap beside it (36px). The frame grows with the window, so this is measured, not fixed. */
    var frames = [];
    function cardWidth() {
      var c = $("#content > .container"); if (!c) return "";
      var cs = getComputedStyle(c), inner = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(inner > 0)) return "";
      return Math.round(window.innerWidth >= 992 ? inner - 340 : inner) + "px";
    }
    function size(rootEl) { var w = cardWidth(); if (w) rootEl.style.setProperty("--bx-card", w); }
    window.addEventListener("resize", function () {
      frames = frames.filter(function (r) { return r.ownerDocument && r.ownerDocument.defaultView; });
      frames.forEach(size);
    });
    function dress(editor) {
      run("editor", function () {
        if (!editor.document || editor.mode !== "wysiwyg") return;            // not in Source view
        var doc = editor.document.$, root = doc && doc.documentElement;
        if (!doc || !doc.body || doc === d) return;                            // an editor drawn in the page itself already has the page's styles
        if ((sheet || written) && !doc.querySelector("[data-bx]")) {
          var add = function (href, then) {
            var l = doc.createElement("link"); l.rel = "stylesheet"; l.href = href; l.setAttribute("data-bx", "1");
            if (then) l.onload = then;
            doc.head.appendChild(l);
          };
          if (sheet) add(sheet.href);
          else { var st = doc.createElement("style"); st.setAttribute("data-bx", "1"); st.textContent = written.textContent; doc.head.appendChild(st); }
          // Proxima Nova inside the frame, switched on once its files are there (as on the page itself)
          add(KIT, function () {
            var on = function () { root.classList.add("bx-fonts"); };
            if (!doc.fonts || !doc.fonts.load) return on();
            Promise.all(["400", "600", "700", "800"].map(function (w) { return doc.fonts.load(w + ' 1em "proxima-nova"'); })).then(on, function () {});
          });
        }
        doc.body.classList.add("bx-content");
        root.classList.toggle("bx-authored", CONTENT === "authored");
        size(root); if (frames.indexOf(root) < 0) frames.push(root);
      });
    }
    function watch(editor) {
      if (!editor || editor.bxWatched || !/_cke(Body|LongDescription)_txtBody$/.test(editor.name || "")) return;
      editor.bxWatched = true;
      editor.on("contentDom", function () { dress(editor); });   // the frame is rebuilt when the text is reloaded
      editor.on("mode", function () { dress(editor); });         // and when coming back from Source view
      dress(editor);
    }
    Object.keys(CK.instances).forEach(function (k) { watch(CK.instances[k]); });
    CK.on("instanceReady", function (e) { watch(e.editor); });
  }

  function init() {
    run("brand", brand);
    run("pageHead", pageHead);
    run("rail", rail);
    run("accordions", accordions);
    run("editors", editors);
    var tries = 0;
    (function again() { if (!run("helpLink", helpLink) && ++tries < 14) setTimeout(again, 500); })();
    // Today's biola-scripts.js adds its menu items after 1 second, so wait for those before filling
    // gaps, or they would be added twice. The proposed version adds them at once and says so.
    if (window.buScriptsReady) run("menuFix", menuFix);
    else setTimeout(function () { run("menuFix", menuFix); }, window.jQuery ? 1500 : 0);
    html.classList.add("bx-ready");
    show();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
