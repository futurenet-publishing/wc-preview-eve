/* Behaviour for the White & Company demo site.
   DEMO ONLY: the forms do not send anywhere. A valid form shows the thank-you message
   without posting (DEMO below), visits are not counted and there is no analytics.
   For a live site, set DEMO to false: enquiries then post to ENDPOINT. */
(function () {
  var ENDPOINT = window.PARDY_QUOTE_ENDPOINT || "/wc-preview-eve/no-server/send-enquiry.php";
  // Demo: nothing is posted, counted or tracked (see the note at the top).
  var DEMO = true;
  var DEMO_THANKS = "Thank you. This is a demonstration site, so your details have not been sent anywhere. To arrange a free survey, call 01489 854875.";
  var GA_ID = "";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  root.classList.add("js");

  function pardyChatCss() {
    return [
      ":host, :host([data-open='true']), :host([data-open='false']) {",
      "position: relative !important; inset: auto !important; bottom: auto !important; right: auto !important;",
      "width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important;",
      "display: block !important; z-index: 1 !important;",
      "}",
      ".chat-button, .chat-button-message { display: none !important; }",
      ".chatbot-container, .chatbot-container.open {",
      "display: flex !important; opacity: 1 !important; transform: none !important; transition: none !important;",
      "width: 100% !important; height: 100% !important; max-height: none !important;",
      "border: 0 !important; border-radius: 0 !important; box-shadow: none !important;",
      "background: transparent !important; backdrop-filter: none !important;",
      "font-family: var(--font-ui, Arial, sans-serif) !important;",
      "}",
      ".chat-header {",
      "background: transparent !important; color: #141414 !important;",
      "border: 0 !important; padding: 20px 20px 6px !important;",
      "}",
      ".bot-avatar, .bot-info h3 { display: none !important; }",
      ".bot-status { color: #141414 !important; opacity: 1 !important; font-size: 15px !important; font-weight: 600 !important; }",
      ".status-dot { background: var(--amber, #c4161c) !important; }",
      ".pardy-ai-note {",
      "margin: 2px 0 0; font-size: 13px; line-height: 1.35; font-weight: 400; color: #5c6570;",
      "}",
      ".chat-messages { background: transparent !important; padding: 10px 16px 8px !important; }",
      ".message.bot .message-content, .message.user .message-content {",
      "border-radius: 18px !important; box-shadow: none !important;",
      "}",
      ".message.bot .message-content { background: var(--amber, #c4161c) !important; color: #fff !important; }",
      ".message.bot .message-content a { color: #fff !important; text-decoration: underline !important; }",
      ".message.bot .message-time, .message.bot .message-content small { color: rgba(255, 255, 255, 0.85) !important; }",
      ".message.user .message-content { background: #ececec !important; color: #141414 !important; }",
      ".message.user .message-time { color: rgba(20, 20, 20, 0.45) !important; }",
      ".typing-indicator { background: var(--amber, #c4161c) !important; border-radius: 18px !important; }",
      ".typing-dot { background: #fff !important; }",
      ".chat-input { border: 0 !important; background: transparent !important; padding: 8px 16px 6px !important; }",
      ".message-input {",
      "border: 1px solid rgba(20, 20, 20, 0.28) !important; background: transparent !important;",
      "border-radius: 999px !important; box-shadow: none !important;",
      "}",
      ".send-button, .send-button:hover {",
      "background: var(--amber, #c4161c) !important; color: #fff !important; box-shadow: none !important;",
      "}",
      ".send-button:hover { background: var(--violet, #1c1c1c) !important; color: #fff !important; }",
      ".message-input:focus { background: transparent !important; border-color: var(--amber, #c4161c) !important; box-shadow: none !important; }",
      ".message-option { border-color: var(--amber, #c4161c) !important; color: var(--violet, #1c1c1c) !important; background: #fff !important; }",
      ".pardy-powered {",
      "margin: 0; padding: 0 16px 12px; text-align: center; flex: 0 0 auto;",
      "font-size: 12px; line-height: 1.3; color: #6d7580; background: transparent;",
      "}",
      ".chat-messages::-webkit-scrollbar-thumb { background: rgba(80, 80, 80, 0.35) !important; }"
    ].join("");
  }

  function dressEmbeddedChat(bot) {
    var slot = bot.parentElement;
    var watched = false;
    function apply() {
      var shadow = bot.shadowRoot;
      if (!shadow) return false;
      var messages = shadow.getElementById("chatMessages");
      if (!messages) return false;
      if (!watched) {
        watched = true;
        new MutationObserver(function () { apply(); }).observe(shadow, { childList: true });
      }
      if (!shadow.getElementById("pardy-chat-style")) {
        var style = document.createElement("style");
        style.id = "pardy-chat-style";
        style.textContent = pardyChatCss();
        shadow.appendChild(style);
      }
      var info = shadow.querySelector(".bot-info");
      if (info && !info.querySelector(".pardy-ai-note")) {
        var note = document.createElement("p");
        note.className = "pardy-ai-note";
        note.textContent = "Every request goes straight to the office.";
        info.appendChild(note);
      }
      var inputRow = shadow.querySelector(".chat-input");
      if (inputRow && !shadow.querySelector(".pardy-powered")) {
        var credit = document.createElement("p");
        credit.className = "pardy-powered";
        credit.textContent = "powered by: AI Sales Conversion";
        inputRow.insertAdjacentElement("afterend", credit);
      }
      if (typeof bot.open === "function" && !bot.isOpen) bot.open();
      if (!messages.dataset.pardyScroll) {
        messages.dataset.pardyScroll = "1";
        var pin = function () { messages.scrollTop = messages.scrollHeight; };
        new MutationObserver(pin).observe(messages, { childList: true, subtree: true, characterData: true });
        pin();
      }
      if (slot) slot.classList.add("is-ready");
      return true;
    }
    if (apply()) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (apply() || tries > 80) clearInterval(timer);
      if (tries > 80 && slot && !slot.classList.contains("is-ready")) {
        slot.classList.add("is-failed");
        if (!slot.querySelector(".pardy-chat-fallback")) {
          var fail = document.createElement("p");
          fail.className = "pardy-chat-fallback";
          fail.textContent = "Live help could not open. Call 01489 854875.";
          slot.appendChild(fail);
        }
      }
    }, 50);
  }

  function track(name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  }

  function openMail(url) {
    var link = document.createElement("a");
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /* Where an enquiry came from, sent with each form. Without analytics consent,
     only what this page already knows: its address, the site that linked to it
     and any campaign tags in its address; nothing is stored. With consent, the
     first page of the visit and how the visitor arrived, kept in this tab's
     session storage (gone when the tab closes). */
  var VISIT_KEY = "pardy-visit";
  var SOURCE_FIELDS = ["landing_page", "referrer_host", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "from_ad_click"];

  function referrerHost() {
    try {
      var host = document.referrer ? new URL(document.referrer).hostname : "";
      return host && host !== location.hostname ? host : "";
    } catch (e) {
      return "";
    }
  }

  function campaign() {
    var out = {};
    try {
      var q = new URLSearchParams(location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(function (k) {
        if (q.get(k)) out[k] = q.get(k).slice(0, 200);
      });
      if (q.get("gclid") || q.get("gbraid") || q.get("wbraid") || q.get("msclkid")) out.from_ad_click = "true";
    } catch (e) {}
    return out;
  }

  function rememberVisit() {
    if (readConsent() !== "granted") return;
    try {
      if (sessionStorage.getItem(VISIT_KEY)) return;
      var visit = campaign();
      visit.landing_page = location.pathname;
      visit.referrer_host = referrerHost();
      sessionStorage.setItem(VISIT_KEY, JSON.stringify(visit));
    } catch (e) {}
  }

  /* The FutureNet Dashboard's own visitor counter: one small request to
     /visit.php (this site's own address) per page viewed. Nothing is stored in
     the browser; visit.php turns the visitor into a code that changes every
     day, so no one can be followed or identified. Until the privacy policy
     covers counting without asking, it only counts visitors who have turned
     Analytics on in the cookie banner: set COUNT_WITHOUT_CONSENT to true to
     count everyone. */
  var COUNT_WITHOUT_CONSENT = false;
  var counted = false;

  function countVisit() {
    if (DEMO) return;
    if (counted || (!COUNT_WITHOUT_CONSENT && readConsent() !== "granted")) return;
    counted = true;
    var view = campaign();
    view.path = location.pathname;
    view.referrer_host = referrerHost();
    view.w = String(window.innerWidth || 0);
    var body = JSON.stringify(view);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/wc-preview-eve/no-server/visit.php", new Blob([body], { type: "application/json" }))) return;
    } catch (e) {}
    try {
      fetch("/wc-preview-eve/no-server/visit.php", { method: "POST", body: body, headers: { "Content-Type": "application/json" }, keepalive: true, credentials: "omit" });
    } catch (e) {}
  }

  function withSource(data, formName) {
    var visit = {};
    if (readConsent() === "granted") {
      try {
        visit = JSON.parse(sessionStorage.getItem(VISIT_KEY) || "{}") || {};
      } catch (e) {}
    }
    var here = campaign();
    here.referrer_host = referrerHost();
    data.form = formName;
    SOURCE_FIELDS.forEach(function (k) {
      var value = visit[k] || here[k];
      if (value) data[k] = value;
    });
    return data;
  }

  /* Header shadow */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* The player stays unloaded until it is needed. Desktop shows it straight away.
     On a phone the poster is what you see, and the tap below starts the player. */
  document.querySelectorAll(".split-video iframe[data-src]").forEach(function (frame) {
    if (window.matchMedia("(min-width: 720px)").matches) frame.src = frame.dataset.src;
  });

  /* Phone: the YouTube play control inside the frame does not receive the tap. */
  document.querySelectorAll("[data-youtube-play]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = btn.closest(".split-video");
      var old = box && box.querySelector("iframe");
      if (!old) return;
      var src = old.getAttribute("src") || old.dataset.src || "";
      if (src.indexOf("autoplay=") === -1) {
        src += (src.indexOf("?") === -1 ? "?" : "&") + "autoplay=1";
      }
      var frame = document.createElement("iframe");
      frame.src = src;
      frame.title = old.title;
      frame.setAttribute("allow", old.getAttribute("allow") || "");
      frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      frame.allowFullscreen = true;
      old.replaceWith(frame);
      box.classList.add("is-playing");
    });
  });

  function cardDate(card) {
    var date = card.getAttribute("data-date") || "";
    if (date) return date;
    var time = card.querySelector("time");
    return (time && time.getAttribute("datetime")) || "";
  }

  function sortByDate(list, sort) {
    return list.slice().sort(function (a, b) {
      var da = cardDate(a);
      var db = cardDate(b);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      if (sort === "oldest") return da < db ? -1 : da > db ? 1 : 0;
      return da > db ? -1 : da < db ? 1 : 0;
    });
  }

  /* The feature slot is a different shape from a card. Keep the displaced
     article in the grid so a newer card can take the slot next time. */
  function cardFromFeature(feature) {
    var card = document.createElement("a");
    card.className = "card reveal";
    card.href = feature.getAttribute("href") || "";
    var titleEl = feature.querySelector(".feature-post-title");
    var title = titleEl ? titleEl.textContent.trim() : "";
    var authorEl = feature.querySelector(".card-author");
    var author = authorEl ? authorEl.textContent.trim() : "";
    var line = "";
    Array.prototype.forEach.call(feature.querySelectorAll(".feature-post-copy > p"), function (p) {
      if (p.classList.contains("eyebrow") || p.classList.contains("card-meta")) return;
      line = p.textContent.trim();
    });
    var date = cardDate(feature);
    card.setAttribute("data-title", feature.getAttribute("data-title") || title);
    card.setAttribute("data-line", feature.getAttribute("data-line") || line);
    card.setAttribute("data-author", feature.getAttribute("data-author") || author);
    if (date) card.setAttribute("data-date", date);
    var tags = feature.getAttribute("data-tags");
    if (tags) card.setAttribute("data-tags", tags);
    var img = feature.querySelector("img");
    var thumb = document.createElement("div");
    thumb.className = "card-thumb";
    if (img) {
      var copy = img.cloneNode(true);
      copy.setAttribute("loading", "lazy");
      copy.setAttribute("decoding", "async");
      thumb.appendChild(copy);
    }
    card.appendChild(thumb);
    var heading = document.createElement("h3");
    heading.textContent = title;
    card.appendChild(heading);
    var meta = feature.querySelector(".card-meta");
    if (meta) card.appendChild(meta.cloneNode(true));
    var blurb = document.createElement("p");
    blurb.textContent = line;
    card.appendChild(blurb);
    var arrow = feature.querySelector(".arrow-link");
    if (arrow) {
      var link = arrow.cloneNode(true);
      var text = link.firstChild;
      while (text && text.nodeType !== 3) text = text.nextSibling;
      if (text) text.nodeValue = "Read more ";
      card.appendChild(link);
    }
    return card;
  }

  function fillFeatureFromCard(feature, card) {
    feature.href = card.getAttribute("href") || "";
    feature.hidden = false;
    var date = cardDate(card);
    if (date) feature.setAttribute("data-date", date);
    ["data-title", "data-line", "data-author"].forEach(function (name) {
      var value = card.getAttribute(name);
      if (value) feature.setAttribute(name, value);
    });
    var img = card.querySelector("img");
    var slot = feature.querySelector(".photo-slot");
    if (slot && img) {
      var existing = slot.querySelector("img");
      var copy = img.cloneNode(true);
      copy.removeAttribute("loading");
      if (existing) existing.replaceWith(copy);
      else slot.appendChild(copy);
    }
    var title = card.getAttribute("data-title") || (card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : "");
    var titleEl = feature.querySelector(".feature-post-title");
    if (titleEl) titleEl.textContent = title;
    var meta = card.querySelector(".card-meta");
    var featureMeta = feature.querySelector(".card-meta");
    if (meta && featureMeta) featureMeta.replaceWith(meta.cloneNode(true));
    var line = card.getAttribute("data-line") || "";
    if (!line) {
      Array.prototype.forEach.call(card.querySelectorAll(":scope > p"), function (p) {
        if (!p.classList.contains("card-meta")) line = p.textContent.trim();
      });
    }
    var copy = feature.querySelector(".feature-post-copy");
    if (copy) {
      Array.prototype.forEach.call(copy.querySelectorAll(":scope > p"), function (p) {
        if (!p.classList.contains("eyebrow") && !p.classList.contains("card-meta")) p.textContent = line;
      });
    }
  }

  /* Two rows of articles under the featured post (filtered set on blog index).
     The feature slot is always the newest dated post; the grid is the rest. */
  document.querySelectorAll(".post-grid").forEach(function (grid) {
    var wrap = grid.closest(".wrap") || grid.parentElement;
    var feature = wrap ? wrap.querySelector(".feature-post") : null;
    if (feature) {
      var featureHref = feature.getAttribute("href") || "";
      var already = null;
      Array.prototype.forEach.call(grid.querySelectorAll(":scope > a.card"), function (card) {
        if (card.getAttribute("href") === featureHref) already = card;
      });
      if (!already) grid.appendChild(cardFromFeature(feature));
    }

    var allCards = Array.prototype.slice.call(grid.querySelectorAll(":scope > .card"));
    if (!allCards.length) return;
    var tools = wrap ? wrap.querySelector("[data-blog-tools]") : null;

    function promoteFeature(list) {
      if (!feature) return list;
      if (!list.length) {
        feature.hidden = true;
        return list;
      }
      var lead = sortByDate(list, "newest")[0];
      fillFeatureFromCard(feature, lead);
      return list.filter(function (card) { return card !== lead; });
    }

    if (!(tools && tools.hasAttribute("data-blog-tools"))) {
      var ordered = promoteFeature(sortByDate(allCards, "newest"));
      allCards.forEach(function (card) { card.hidden = true; });
      ordered.forEach(function (card) {
        card.hidden = false;
        card.classList.add("is-in");
        grid.appendChild(card);
      });
      return;
    }
    var emptyEl = tools ? (wrap.querySelector("[data-blog-empty]") || null) : null;

    var pager = document.createElement("nav");
    pager.className = "post-pager";
    pager.setAttribute("aria-label", "Article pages");
    grid.insertAdjacentElement("afterend", pager);

    var searchInput = tools ? tools.querySelector("[data-blog-search]") : null;
    var sortSelect = tools ? tools.querySelector("[data-blog-sort]") : null;
    var clearBtn = tools ? tools.querySelector("[data-blog-clear]") : null;
    var tagButtons = tools ? Array.prototype.slice.call(tools.querySelectorAll(".filter-chip[data-tag]")) : [];
    var filtersRoot = tools ? tools.querySelector("[data-blog-filters]") : null;
    var filtersToggle = tools ? tools.querySelector("[data-blog-filters-toggle]") : null;
    var filtersPanel = tools ? tools.querySelector("[data-blog-filters-panel]") : null;
    var filtersSummary = tools ? tools.querySelector("[data-blog-filters-summary]") : null;

    function columns() {
      var value = getComputedStyle(grid).gridTemplateColumns;
      if (!value || value === "none") return 1;
      var count = value.split(" ").filter(Boolean).length;
      return count || 1;
    }

    function pageSize() {
      return columns() * 4;
    }

    function readParams() {
      var params = new URLSearchParams(window.location.search);
      var tags = (params.get("tag") || "")
        .split(",")
        .map(function (t) { return t.trim(); })
        .filter(Boolean);
      return {
        page: (function () {
          var n = parseInt(params.get("page"), 10);
          return n > 0 ? n : 1;
        })(),
        q: (params.get("q") || "").trim(),
        tags: tags,
        sort: params.get("sort") === "oldest" ? "oldest" : "newest"
      };
    }

    function writeParams(state, push) {
      var url = new URL(window.location.href);
      if (state.page <= 1) url.searchParams.delete("page");
      else url.searchParams.set("page", String(state.page));
      if (tools) {
        if (state.q) url.searchParams.set("q", state.q);
        else url.searchParams.delete("q");
        if (state.tags.length) url.searchParams.set("tag", state.tags.join(","));
        else url.searchParams.delete("tag");
        if (state.sort === "oldest") url.searchParams.set("sort", "oldest");
        else url.searchParams.delete("sort");
        url.searchParams.delete("author");
      }
      var next = url.pathname + url.search + url.hash;
      var current = window.location.pathname + window.location.search + window.location.hash;
      if (next === current) return;
      history[push ? "pushState" : "replaceState"]({}, "", next);
    }

    function setFiltersOpen(open) {
      if (!filtersToggle || !filtersPanel) return;
      filtersToggle.setAttribute("aria-expanded", open ? "true" : "false");
      filtersPanel.hidden = !open;
    }

    function syncControls(state) {
      if (!tools) return;
      if (searchInput && searchInput.value !== state.q) searchInput.value = state.q;
      if (sortSelect) sortSelect.value = state.sort;
      tagButtons.forEach(function (btn) {
        var on = state.tags.indexOf(btn.getAttribute("data-tag")) !== -1;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var active = !!(state.q || state.tags.length || state.sort === "oldest");
      if (clearBtn) clearBtn.hidden = !active;
      if (filtersSummary) {
        if (state.tags.length) {
          filtersSummary.hidden = false;
          filtersSummary.textContent = state.tags.join(", ");
        } else {
          filtersSummary.hidden = true;
          filtersSummary.textContent = "";
        }
      }
    }

    function cardTags(card) {
      return (card.getAttribute("data-tags") || "")
        .split(",")
        .map(function (t) { return t.trim(); })
        .filter(Boolean);
    }

    function matches(card, state) {
      if (state.tags.length) {
        var tags = cardTags(card);
        var hit = state.tags.some(function (t) { return tags.indexOf(t) !== -1; });
        if (!hit) return false;
      }
      if (state.q) {
        var hay = [
          card.getAttribute("data-title") || "",
          card.getAttribute("data-line") || "",
          card.getAttribute("data-author") || "",
          card.getAttribute("data-tags") || ""
        ].join(" ").toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    }

    function paint(scroll, push) {
      var state = readParams();
      syncControls(state);

      var visible = tools
        ? sortByDate(allCards.filter(function (card) { return matches(card, state); }), state.sort)
        : allCards;
      visible = promoteFeature(visible);

      allCards.forEach(function (card) { card.hidden = true; });

      if (emptyEl) {
        emptyEl.hidden = visible.length > 0;
      }

      if (!visible.length) {
        pager.hidden = true;
        pager.innerHTML = "";
        if (push !== undefined) writeParams(Object.assign({}, state, { page: 1 }), !!push);
        return;
      }

      var size = pageSize();
      var pages = Math.max(1, Math.ceil(visible.length / size));
      var page = Math.min(state.page, pages);
      if (page !== state.page) {
        state.page = page;
        writeParams(state, false);
      } else if (push) {
        writeParams(state, true);
      }

      var start = (page - 1) * size;
      visible.forEach(function (card, index) {
        var show = index >= start && index < start + size;
        card.hidden = !show;
        if (show) card.classList.add("is-in");
        grid.appendChild(card);
      });

      pager.hidden = pages < 2;
      pager.innerHTML = "";
      if (pages < 2) {
        if (scroll) {
          var offset0 = header ? header.offsetHeight : 0;
          var top0 = grid.getBoundingClientRect().top + window.scrollY - offset0 - 16;
          window.scrollTo({ top: top0, behavior: reduce ? "auto" : "smooth" });
        }
        return;
      }

      function button(label, target, current) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        if (current) btn.setAttribute("aria-current", "page");
        if (target < 1 || target > pages || target === page) btn.disabled = current ? false : true;
        if (!current && target >= 1 && target <= pages && target !== page) {
          btn.addEventListener("click", function () {
            writeParams(Object.assign({}, readParams(), { page: target }), true);
            paint(true);
          });
        }
        return btn;
      }

      pager.appendChild(button("Previous", page - 1, false));
      var nums = [];
      for (var n = 1; n <= pages; n++) {
        if (pages <= 6 || n === 1 || n === pages || Math.abs(n - page) <= 1) nums.push(n);
      }
      var last = 0;
      nums.forEach(function (n) {
        if (n - last > 1) {
          var gap = document.createElement("span");
          gap.textContent = "…";
          gap.setAttribute("aria-hidden", "true");
          pager.appendChild(gap);
        }
        pager.appendChild(button(String(n), n, n === page));
        last = n;
      });
      pager.appendChild(button("Next", page + 1, false));

      if (scroll) {
        var offset = header ? header.offsetHeight : 0;
        var top = grid.getBoundingClientRect().top + window.scrollY - offset - 16;
        window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      }
    }

    if (tools) {
      if (filtersToggle && filtersPanel) {
        filtersToggle.addEventListener("click", function () {
          var open = filtersToggle.getAttribute("aria-expanded") !== "true";
          setFiltersOpen(open);
        });
        document.addEventListener("click", function (event) {
          if (!filtersRoot || filtersPanel.hidden) return;
          if (filtersRoot.contains(event.target)) return;
          setFiltersOpen(false);
        });
        document.addEventListener("keydown", function (event) {
          if (event.key === "Escape" && filtersPanel && !filtersPanel.hidden) {
            setFiltersOpen(false);
            filtersToggle.focus();
          }
        });
      }
      if (searchInput) {
        var searchTimer = null;
        searchInput.addEventListener("input", function () {
          clearTimeout(searchTimer);
          searchTimer = setTimeout(function () {
            var state = readParams();
            state.q = searchInput.value.trim();
            state.page = 1;
            writeParams(state, true);
            paint(false);
          }, 120);
        });
      }
      if (sortSelect) {
        sortSelect.addEventListener("change", function () {
          var state = readParams();
          state.sort = sortSelect.value === "oldest" ? "oldest" : "newest";
          state.page = 1;
          writeParams(state, true);
          paint(false);
        });
      }
      tagButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var tag = btn.getAttribute("data-tag");
          var state = readParams();
          var idx = state.tags.indexOf(tag);
          if (idx === -1) state.tags.push(tag);
          else state.tags.splice(idx, 1);
          state.page = 1;
          writeParams(state, true);
          paint(false);
        });
      });
      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          writeParams({ page: 1, q: "", tags: [], sort: "newest" }, true);
          paint(false);
        });
      }
    }

    paint(false);
    window.addEventListener("resize", function () { paint(false); });
    window.addEventListener("popstate", function () { paint(false); });
  });

  /* Mobile nav and submenus */
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector(".nav-toggle");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });
  }

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll(".nav-close").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeNav();
      if (navToggle) navToggle.focus();
    });
  });

  document.querySelectorAll(".sub-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parent = btn.closest(".has-sub");
      var sub = parent && (parent.querySelector(".submenu") || parent.querySelector(".mega"));
      if (!sub) return;
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      sub.classList.toggle("is-open", !open);
      parent.classList.toggle("is-open", !open);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav && nav.classList.contains("is-open")) {
      closeNav();
      if (navToggle) navToggle.focus();
    }
  });

  /* Back to top, once the hero has left the screen */
  var toTop = document.querySelector(".to-top-rail");
  if (toTop) {
    var banner = document.querySelector(".r-hero, .hero, .page-hero");
    function showToTop() {
      var passed = banner
        ? banner.getBoundingClientRect().bottom <= 0
        : window.scrollY > 480;
      toTop.classList.toggle("is-on", passed);
    }
    showToTop();
    window.addEventListener("scroll", showToTop, { passive: true });
    window.addEventListener("resize", showToTop);
  }

  /* Quick guide: smooth slide to section under sticky header */
  document.querySelectorAll(".quick-guide a[href^='#']").forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href").slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      target.classList.add("is-guide-target");
      window.setTimeout(function () { target.classList.remove("is-guide-target"); }, 1200);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });

  /* Hero carousel */
  var hero = document.querySelector("[data-carousel]");
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-media img"));
    var prevBtn = hero.querySelector("[data-prev]");
    var nextBtn = hero.querySelector("[data-next]");
    if (slides.length < 2) {
      if (prevBtn) prevBtn.hidden = true;
      if (nextBtn) nextBtn.hidden = true;
      hero.removeAttribute("aria-roledescription");
      if (!slides.length) hero.removeAttribute("tabindex");
    }
    if (slides.length) {
    var dots = Array.prototype.slice.call(hero.querySelectorAll(".dash"));
    var title = hero.querySelector("[data-hero-title]");
    var eyebrow = hero.querySelector("[data-hero-eyebrow]");
    var intro = hero.querySelector("[data-hero-intro]");
    var secondary = hero.querySelector("[data-hero-secondary]");
    // The words for each slide come from the page (homeHero.slides in src/data/text.mjs).
    var copy = [];
    try { copy = JSON.parse(hero.getAttribute("data-slides") || "[]"); } catch (e) { copy = []; }
    if (!copy.length) copy = [{ eyebrow: eyebrow ? eyebrow.textContent : "", title: title ? title.textContent : "", intro: intro ? intro.textContent : "" }];
    var index = 0;
    var timer = null;
    var paused = reduce;
    var pauseBtn = hero.querySelector("[data-pause]");

    function loadRest() {
      slides.forEach(function (img, i) {
        if (i === 0) return;
        if (!img.getAttribute("src") && img.dataset.src) img.src = img.dataset.src;
      });
    }

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (img, i) {
        var on = i === index;
        img.classList.toggle("is-active", on);
        img.alt = on ? img.dataset.alt || "" : "";
        img.setAttribute("aria-hidden", on ? "false" : "true");
      });
      dots.forEach(function (dot, i) {
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      var item = copy[index] || copy[0];
      if (title) title.textContent = item.title;
      if (eyebrow) eyebrow.textContent = item.eyebrow;
      if (intro) intro.textContent = item.intro;
      if (secondary) {
        secondary.href = item.href;
        secondary.textContent = item.label;
      }
      if (index > 0) loadRest();
    }

    function play() {
      if (paused || reduce) return;
      stop();
      timer = window.setInterval(function () { show(index + 1); }, 8000);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function setPaused(next) {
      paused = next;
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseBtn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
        pauseBtn.innerHTML = paused ? playIcon() : pauseIcon();
      }
      if (paused) stop();
      else play();
    }

    if (slides.length > 1 && nextBtn && prevBtn) {
      nextBtn.addEventListener("click", function () {
        show(index + 1);
        if (pauseBtn) play();
      });
      prevBtn.addEventListener("click", function () {
        show(index - 1);
        if (pauseBtn) play();
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        play();
      });
    });
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () { setPaused(!paused); });
    }
    if (slides.length > 1) {
      hero.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") show(index + 1);
        if (event.key === "ArrowLeft") show(index - 1);
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else play();
    });

    if ("requestIdleCallback" in window) requestIdleCallback(loadRest);
    else window.addEventListener("load", loadRest);

    setPaused(reduce || !pauseBtn);
    show(0);
    }
  }

  function pauseIcon() {
    return '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>';
  }
  function playIcon() {
    return '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2.5v11l10-5.5z"/></svg>';
  }

  /* Reviews */
  var reviews = document.querySelector("[data-reviews]");
  if (reviews) {
    var reviewTrack = reviews.querySelector(".reviews-track");
    var cards = reviewTrack.children;
    var cursor = 0;

    function perView() {
      if (window.matchMedia("(min-width: 1080px)").matches) return 3;
      if (window.matchMedia("(min-width: 720px)").matches) return 2;
      return 1;
    }

    function paint() {
      var view = perView();
      var frameEl = reviews.querySelector(".reviews-window");
      var frameStyle = getComputedStyle(frameEl);
      var frame = frameEl.clientWidth - parseFloat(frameStyle.paddingLeft) - parseFloat(frameStyle.paddingRight);
      var gap = 16;
      var cardWidth = Math.floor((frame - gap * (view - 1)) / view);
      Array.prototype.forEach.call(cards, function (card) {
        card.style.flex = "0 0 " + cardWidth + "px";
      });
      var max = Math.max(0, cards.length - view);
      if (cursor > max) cursor = max;
      if (cursor < 0) cursor = max;
      reviewTrack.style.transform = "translateX(" + (-cursor * (cardWidth + gap)) + "px)";
    }

    reviews.querySelector("[data-reviews-next]").addEventListener("click", function () {
      cursor += 1;
      paint();
    });
    reviews.querySelector("[data-reviews-prev]").addEventListener("click", function () {
      cursor -= 1;
      paint();
    });
    window.addEventListener("resize", paint);
    paint();
  }

  /* Accordion */
  document.querySelectorAll(".accordion").forEach(function (list) {
    list.querySelectorAll(".acc-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var item = trigger.closest(".acc-item");
        var open = item.classList.contains("is-open");
        list.querySelectorAll(".acc-item").forEach(function (other) {
          other.classList.remove("is-open");
          var btn = other.querySelector(".acc-trigger");
          var panel = other.querySelector(".acc-panel");
          if (btn) btn.setAttribute("aria-expanded", "false");
          if (panel) panel.hidden = false;
        });
        if (!open) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  });

  /* The pop-up chat (computers and tablets): the site's own button in the corner
     instead of 6lists' bubble and message, and the window in the site's colours
     and fonts, like the chat on the page. If the chat never loads, 6lists' own
     bubble is left alone and our button stays hidden. */
  (function () {
    var bot = document.querySelector(".site-footer > smart-ai");
    var launcher = document.querySelector("[data-chat-launcher]");
    if (!bot || !launcher || !window.customElements) return;
    var css = [
      ".chat-button, .chat-button-message { display: none !important; }",
      // Open, the chat sits above the Call us bar and the cookie banner (on phones it fills the screen).
      ":host([data-open='true']) { z-index: 1000002 !important; }",
      ":host(:not([data-open='true'])) { width: 0 !important; height: 0 !important; overflow: hidden !important; }",
      ".chatbot-container {",
      "background: #fff !important; backdrop-filter: none !important; border: 1px solid rgba(20, 20, 20, 0.14) !important;",
      "border-radius: 12px !important; box-shadow: 0 16px 36px rgba(20, 20, 20, 0.18) !important;",
      "font-family: var(--font-ui, Arial, sans-serif) !important;",
      "}",
      ".chat-header { background: var(--violet, #1c1c1c) !important; color: #fff !important; padding: 16px 56px 16px 18px !important; }",
      ".bot-info h3 { font-family: var(--font-display, Georgia, serif) !important; font-weight: 700 !important; letter-spacing: -0.01em; }",
      ".status-dot { background: #3ccf6e !important; }",
      ".pardy-ai-note { margin: 2px 0 0; font-size: 12.5px; line-height: 1.35; color: rgba(255, 255, 255, 0.85); }",
      ".close-button { background: rgba(255, 255, 255, 0.16) !important; color: #fff !important; }",
      ".close-button:hover { background: rgba(255, 255, 255, 0.3) !important; }",
      ".chat-messages { background: #f9f9f9 !important; }",
      ".message-content { border-radius: 18px !important; box-shadow: none !important; }",
      ".message.bot .message-content { background: var(--amber, #c4161c) !important; color: #fff !important; }",
      ".message.bot .message-content a { color: #fff !important; text-decoration: underline !important; }",
      ".message.bot .message-time, .message.bot .message-content small { color: rgba(255, 255, 255, 0.85) !important; }",
      ".message.user .message-content { background: #ececec !important; color: #141414 !important; }",
      ".message.user .message-time { color: rgba(20, 20, 20, 0.45) !important; }",
      ".typing-indicator { background: var(--amber, #c4161c) !important; border-radius: 18px !important; }",
      ".typing-dot { background: #fff !important; }",
      ".chat-input { background: #fff !important; border-top: 1px solid rgba(20, 20, 20, 0.1) !important; }",
      ".message-input { border: 1px solid rgba(20, 20, 20, 0.28) !important; background: #fff !important; border-radius: 14px !important; box-shadow: none !important; }",
      ".message-input:focus { border-color: var(--amber, #c4161c) !important; box-shadow: none !important; }",
      ".send-button, .send-button:hover { background: var(--amber, #c4161c) !important; color: #fff !important; box-shadow: none !important; }",
      ".send-button:hover { background: var(--violet, #1c1c1c) !important; color: #fff !important; }",
      ".message-option { border-color: var(--amber, #c4161c) !important; color: var(--violet, #1c1c1c) !important; background: #fff !important; }",
      ".chat-messages::-webkit-scrollbar-thumb { background: rgba(80, 80, 80, 0.35) !important; }"
    ].join("");
    var watched = false;
    function dress() {
      var shadow = bot.shadowRoot;
      var button = shadow && shadow.getElementById("chatButton");
      if (!button) return false;
      if (!watched) {
        watched = true;
        // 6lists redraws the chat now and then, which drops what was added: add it again.
        new MutationObserver(dress).observe(shadow, { childList: true });
      }
      if (!shadow.getElementById("pardy-popup-style")) {
        var style = document.createElement("style");
        style.id = "pardy-popup-style";
        style.textContent = css;
        shadow.appendChild(style);
      }
      var info = shadow.querySelector(".bot-info");
      var note = bot.getAttribute("data-window-note");
      if (info && note && !info.querySelector(".pardy-ai-note")) {
        var p = document.createElement("p");
        p.className = "pardy-ai-note";
        p.textContent = note;
        info.appendChild(p);
      }
      var slot = launcher.querySelector("[data-chat-avatar]");
      var img = button.querySelector("img");
      if (slot && img && !slot.firstChild) {
        var face = document.createElement("img");
        face.src = img.src;
        face.alt = "";
        slot.appendChild(face);
      }
      if (slot && !slot.firstChild) slot.hidden = true;
      if (!bot.isOpen) launcher.hidden = false;
      return true;
    }
    customElements.whenDefined("smart-ai").then(function () {
      if (dress()) return;
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        if (dress() || tries > 150) clearInterval(timer);
      }, 100);
    });
    var opener = launcher.querySelector("[data-chat-open]");
    var shrink = launcher.querySelector("[data-chat-shrink]");
    // The × shrinks the button to the assistant's photo (remembered on this device); the photo still opens the chat.
    var SMALL = "pardy-chat-small";
    try { if (window.localStorage.getItem(SMALL) === "1") launcher.classList.add("is-small"); } catch (e) {}
    if (opener) opener.addEventListener("click", function () {
      if (typeof bot.open === "function") bot.open();
    });
    if (shrink) shrink.addEventListener("click", function () {
      launcher.classList.add("is-small");
      try { window.localStorage.setItem(SMALL, "1"); } catch (e) {}
      if (opener) opener.focus({ preventScroll: true });
    });
    bot.addEventListener("open", function () { launcher.hidden = true; });
    bot.addEventListener("close", function () {
      setTimeout(function () { launcher.hidden = false; if (opener) opener.focus({ preventScroll: true }); }, 300);
    });
  })();

  /* FAQ page topics: a card opens its questions below the cards; one at a time.
     Without scripts every topic is simply shown. An address ending #faq-storage opens that topic. */
  document.querySelectorAll("[data-faq-topics]").forEach(function (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-faq-topic]"));
    function show(id, scroll) {
      cards.forEach(function (card) {
        var on = card.getAttribute("data-faq-topic") === id;
        card.setAttribute("aria-expanded", on ? "true" : "false");
        var panel = document.getElementById(card.getAttribute("data-faq-topic"));
        if (panel) panel.classList.toggle("is-open", on);
      });
      var open = id && document.getElementById(id);
      if (open && scroll) open.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        var id = card.getAttribute("data-faq-topic");
        var isOpen = card.getAttribute("aria-expanded") === "true";
        show(isOpen ? null : id, !isOpen);
        if (!isOpen && history.replaceState) history.replaceState(null, "", "#" + id);
      });
    });
    document.querySelectorAll("[data-faq-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.closest("[data-faq-panel]").id;
        show(null, false);
        if (history.replaceState) history.replaceState(null, "", location.pathname);
        grid.scrollIntoView({ behavior: "smooth", block: "center" });
        var card = grid.querySelector('[data-faq-topic="' + id + '"]');
        if (card) card.focus({ preventScroll: true });
      });
    });
    var hash = location.hash.slice(1);
    if (hash && grid.querySelector('[data-faq-topic="' + hash + '"]')) show(hash, true);
  });

  /* Scroll reveal. Marketing blocks only, so long articles stay still. */
  [
    ".sec-head",
    ".svc-card",
    ".process-card",
    ".trust-item",
    ".town-card",
    "[data-reviews]",
    ".talk-card",
    ".benefit-card",
    ".offer-card",
    ".history-node",
    ".members-row",
    ".feature-post",
    ".split-photo",
    ".split-card"
  ].forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.classList.add("reveal");
    });
  });

  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) {
      var group = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(Math.max(group, 0), 6) * 55 + "ms";
      io.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Phone clicks, separate from the form key event */
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="tel:"]');
    if (!link) return;
    track("phone_click", { link_url: link.getAttribute("href"), page_location: location.pathname });
  });

  document.querySelectorAll("[data-quick-form]").forEach(function (quick) {
    quick.addEventListener("submit", function (event) {
      var name = quick.elements.name.value.trim();
      var contact = quick.elements.contact.value.trim();
      var move = quick.elements.move.value;
      var email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var digits = contact.replace(/\D/g, "");
      var contactOk = email.test(contact) || digits.length >= 10;
      quick.querySelectorAll(".field").forEach(function (field) {
        var input = field.querySelector("input, select");
        var slot = field.querySelector(".field-error");
        if (!input || !slot) return;
        var message = "";
        if (input.name === "name" && name.length < 2) message = "Enter your name.";
        if (input.name === "contact" && !contactOk) message = "Enter a phone number or email address.";
        if (input.name === "move" && !move) message = "Choose a move type.";
        slot.textContent = message;
        field.classList.toggle("is-invalid", Boolean(message));
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      });
      if (name.length < 2 || !contactOk || !move) event.preventDefault();
    });
  });

  /* Homepage hero: three choices in the form strip. */
  var heroChoices = document.querySelector("[data-hero-choices]");
  if (heroChoices) {
    var heroCard = heroChoices.querySelector(".hero-choice");
    var heroPanel = heroChoices.querySelector("[data-hero-panel]");
    var heroDialog = heroChoices.querySelector("[data-hero-dialog]");
    var heroHome = heroPanel ? heroPanel.parentElement : null;
    var heroTitle = heroChoices.querySelector("[data-hero-title]");
    var heroButtons = Array.prototype.slice.call(heroChoices.querySelectorAll("[data-hero-choice]"));
    var heroViews = Array.prototype.slice.call(heroChoices.querySelectorAll("[data-hero-view]"));
    var heroBack = heroChoices.querySelector("[data-hero-back]");
    var heroForm = document.getElementById("hero-enquiry-form");
    var heroLabels = { form: "Contact form", agent: "AI agent" };
    var heroPhone = window.matchMedia("(max-width: 719px)");

    function showHeroChoice(key) {
      heroButtons.forEach(function (button) {
        var on = button.getAttribute("data-hero-choice") === key;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-expanded", on ? "true" : "false");
      });
      heroViews.forEach(function (view) {
        var on = view.getAttribute("data-hero-view") === key;
        view.classList.toggle("is-on", on);
      });
      if (heroTitle) heroTitle.textContent = heroLabels[key] || "Contact";
      if (heroPanel) heroPanel.classList.add("is-open");
      if (heroPhone.matches && heroDialog && heroPanel) {
        heroDialog.appendChild(heroPanel);
        if (heroCard) heroCard.classList.remove("is-chosen");
        if (!heroDialog.open) heroDialog.showModal();
        document.body.classList.add("choice-open");
      } else {
        if (heroHome && heroPanel && heroPanel.parentElement !== heroHome) heroHome.appendChild(heroPanel);
        if (heroDialog && heroDialog.open) heroDialog.close();
        if (heroCard) heroCard.classList.add("is-chosen");
        document.body.classList.remove("choice-open");
      }
      if (key === "agent") mountHeroChat();
      if (key === "form") {
        var first = document.getElementById("hero-first");
        if (first) first.focus();
      }
    }

    function closeHeroChoice() {
      heroButtons.forEach(function (button) {
        button.classList.remove("is-on");
        button.setAttribute("aria-expanded", "false");
      });
      heroViews.forEach(function (view) { view.classList.remove("is-on"); });
      if (heroPanel) heroPanel.classList.remove("is-open");
      if (heroCard) heroCard.classList.remove("is-chosen");
      document.body.classList.remove("choice-open");
      if (heroHome && heroPanel && heroPanel.parentElement !== heroHome) heroHome.appendChild(heroPanel);
      if (heroDialog && heroDialog.open) heroDialog.close();
    }

    heroButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        showHeroChoice(button.getAttribute("data-hero-choice"));
      });
    });
    if (heroBack) heroBack.addEventListener("click", closeHeroChoice);
    if (heroDialog) {
      heroDialog.addEventListener("click", function (event) {
        if (event.target === heroDialog) closeHeroChoice();
      });
      heroDialog.addEventListener("close", function () {
        if (heroPanel && heroPanel.parentElement === heroDialog) closeHeroChoice();
      });
    }

    function dressHeroChat(bot) {
      dressEmbeddedChat(bot);
    }

    function mountHeroChat() {
      var slot = heroChoices.querySelector("[data-hero-chat]");
      if (!slot || slot.querySelector("smart-ai")) return;
      function place() {
        if (slot.querySelector("smart-ai")) return;
        var bot = document.createElement("smart-ai");
        bot.setAttribute("botid", document.body.dataset.chatBot || "");
        bot.setAttribute("data-chat-kind", "embedded");
        bot.setAttribute("apiPath", document.body.dataset.chatApi || "");
        // 6lists reads its server when the chat is created, before this attribute exists: give it the server
        // now, or its setup goes to the old server (smartai.6lists.com) and the chat is filed there.
        bot.apiPath = bot.getAttribute("apiPath");
        slot.appendChild(bot);
        dressHeroChat(bot);
      }
      if (window.customElements && customElements.get("smart-ai")) place();
      else if (window.customElements) customElements.whenDefined("smart-ai").then(place);
      else slot.textContent = "Live help could not open. Call 01489 854875.";
    }

    if (heroForm) {
      var heroSummary = heroForm.querySelector("[data-hero-summary]");
      var heroSuccess = heroForm.parentElement.querySelector("[data-hero-success]") || heroChoices.querySelector("[data-hero-success]");

      function heroField(name) {
        var el = heroForm.elements[name];
        return el && el.closest ? el.closest(".field") : null;
      }

      function heroError(name, message) {
        var field = heroField(name);
        var slot = field && field.querySelector(".field-error");
        if (!field || !slot) return;
        slot.textContent = message || "";
        field.classList.toggle("is-invalid", Boolean(message));
        var input = heroForm.elements[name];
        if (input) {
          if (message) input.setAttribute("aria-invalid", "true");
          else input.removeAttribute("aria-invalid");
        }
      }

      function heroMail(data) {
        var lines = [
          "Enquiry from the White & Company homepage",
          "",
          "First name: " + data.first_name,
          "Last name: " + data.last_name,
          "Email: " + data.email,
          "Phone: " + data.phone,
          "Enquiry: " + data.topic,
          "Message: " + (data.message || "Not given")
        ];
        return "mailto:hq@whiteandcompany.co.uk?subject=" + encodeURIComponent("Enquiry from the website") + "&body=" + encodeURIComponent(lines.join("\n"));
      }

      heroForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (heroForm.elements.company_website && heroForm.elements.company_website.value) {
          heroForm.hidden = true;
          if (heroSuccess) heroSuccess.hidden = false;
          return;
        }
        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(heroForm.elements.email.value.trim());
        var phoneOk = heroForm.elements.phone.value.replace(/\D/g, "").length >= 10;
        var first = heroForm.elements.first_name.value.trim();
        var last = heroForm.elements.last_name.value.trim();
        var topic = heroForm.elements.topic.value;
        var consent = heroForm.elements.consent.checked;
        heroError("first_name", first ? "" : "Enter your first name.");
        heroError("last_name", last ? "" : "Enter your last name.");
        heroError("email", emailOk ? "" : "Enter an email address.");
        heroError("phone", phoneOk ? "" : "Enter a phone number.");
        heroError("topic", topic ? "" : "Choose an enquiry type.");
        heroError("consent", consent ? "" : "Tick the box so we can contact you.");
        if (heroSummary) heroSummary.hidden = true;
        if (!first || !last || !emailOk || !phoneOk || !topic || !consent) {
          if (heroSummary) {
            heroSummary.hidden = false;
            heroSummary.textContent = "Check the fields marked below.";
          }
          var bad = heroForm.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
          if (bad) bad.focus();
          return;
        }
        var data = {
          first_name: first,
          last_name: last,
          email: heroForm.elements.email.value.trim(),
          phone: heroForm.elements.phone.value.trim(),
          topic: topic,
          message: heroForm.elements.message.value.trim(),
          consent: true,
          page: location.pathname
        };
        withSource(data, "hero_form");
        var submitBtn = heroForm.querySelector("[type='submit']");
        if (submitBtn) submitBtn.disabled = true;

        function heroDone(message) {
          heroForm.hidden = true;
          if (heroSuccess) {
            heroSuccess.hidden = false;
            var copy = heroSuccess.querySelector("[data-hero-success-copy]");
            if (copy) copy.textContent = message;
            heroSuccess.focus();
          }
          if (typeof track === "function") track("generate_lead", { method: "hero_form", move_type: data.topic });
        }

        if (DEMO) { heroDone(DEMO_THANKS); return; }
        if (ENDPOINT) {
          fetch(ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
          }).then(function (res) {
            if (!res.ok) throw new Error("Request failed");
            heroDone("Thank you. We have your enquiry and will call you.");
          }).catch(function () {
            heroDone("We could not send the form just now. Please call 01489 854875 or email hq@whiteandcompany.co.uk.");
          });
        } else {
          heroDone("An email to hq@whiteandcompany.co.uk is ready with your enquiry. Send it, and we will come back to you. If it did not open, call 01489 854875.");
          openMail(heroMail(data));
        }
      });
    }
  }

  /* Quote form */
  var form = document.getElementById("quote-form");
  if (form) {
    var more = form.querySelector(".quote-more");
    var continueBtn = form.querySelector("[data-continue]");
    var summary = form.querySelector(".form-summary");
    var success = form.parentElement.querySelector(".form-success");
    var params = new URLSearchParams(location.search);

    ["name", "contact", "move"].forEach(function (key) {
      var el = form.elements[key];
      if (el && params.get(key)) el.value = params.get(key);
    });

    function fieldOf(name) {
      var el = form.elements[name];
      return el && (el.closest ? el.closest(".field") : form.querySelector('[name="' + name + '"]').closest(".field"));
    }

    function setError(name, message) {
      var field = fieldOf(name);
      var slot = field && field.querySelector(".field-error");
      if (!field || !slot) return;
      slot.textContent = message || "";
      field.classList.toggle("is-invalid", Boolean(message));
      var input = form.elements[name];
      if (input && input.setAttribute) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    }

    function contactOk(value) {
      var v = value.trim();
      var email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var digits = v.replace(/\D/g, "");
      return email.test(v) || digits.length >= 10;
    }

    function postcodeOk(value) {
      return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(value.trim());
    }

    function needsDestination(move) {
      return ["house", "europe", "international", "shipping"].indexOf(move) !== -1;
    }

    function validateStepOne() {
      var ok = true;
      var name = form.elements.name.value.trim();
      var contact = form.elements.contact.value.trim();
      var move = form.elements.move.value;
      setError("name", name.length < 2 ? "Enter your name." : "");
      setError("contact", contactOk(contact) ? "" : "Enter a phone number or email address.");
      setError("move", move ? "" : "Choose what you need.");
      if (name.length < 2 || !contactOk(contact) || !move) ok = false;
      return ok;
    }

    function validateAll() {
      var ok = validateStepOne();
      var move = form.elements.move.value;
      var from = form.elements.from_postcode.value.trim();
      var to = form.elements.to_place.value.trim();
      var size = form.elements.property_size.value;
      var survey = form.querySelector('input[name="survey"]:checked');
      var consent = form.elements.consent.checked;
      setError("from_postcode", postcodeOk(from) ? "" : "Enter a UK postcode for the collection address.");
      if (needsDestination(move)) setError("to_place", to.length >= 2 ? "" : "Enter the town or postcode you are moving to.");
      else setError("to_place", "");
      var date = form.elements.move_date.value;
      var today = new Date().toISOString().slice(0, 10);
      if (date && date < today) {
        setError("move_date", "Choose today or a later date.");
        ok = false;
      } else setError("move_date", "");
      setError("property_size", size ? "" : "Choose a property size.");
      setError("survey", survey ? "" : "Choose a survey.");
      setError("consent", consent ? "" : "Tick the box so we can contact you about this enquiry.");
      if (!postcodeOk(from) || !size || !survey || !consent) ok = false;
      if (needsDestination(move) && to.length < 2) ok = false;
      return ok;
    }

    function openMore() {
      more.classList.add("is-open");
      if (continueBtn) continueBtn.hidden = true;
      var first = form.elements.from_postcode;
      if (first) first.focus();
    }

    function payload() {
      var survey = form.querySelector('input[name="survey"]:checked');
      return {
        name: form.elements.name.value.trim(),
        contact: form.elements.contact.value.trim(),
        move: form.elements.move.value,
        from_postcode: form.elements.from_postcode.value.trim(),
        to_place: form.elements.to_place.value.trim(),
        move_date: form.elements.move_date.value,
        property_size: form.elements.property_size.value,
        survey: survey ? survey.value : "",
        consent: true,
        page: location.pathname
      };
    }

    function mailto(data) {
      var lines = [
        "Survey request from the White & Company website",
        "",
        "Name: " + data.name,
        "Phone or email: " + data.contact,
        "What they need: " + data.move,
        "From: " + data.from_postcode,
        "To: " + data.to_place,
        "Move date: " + (data.move_date || "Not given"),
        "Property size: " + data.property_size,
        "Survey: " + data.survey
      ];
      return "mailto:hq@whiteandcompany.co.uk?subject=" + encodeURIComponent("Survey request from the website") + "&body=" + encodeURIComponent(lines.join("\n"));
    }

    if (continueBtn) {
      continueBtn.addEventListener("click", function () {
        summary.hidden = true;
        if (!validateStepOne()) {
          summary.hidden = false;
          summary.textContent = "Check the fields marked below.";
          return;
        }
        openMore();
      });
    }

    ["name", "contact", "move"].forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      el.addEventListener("blur", function () { if (form.dataset.touched) validateStepOne(); });
      el.addEventListener("input", function () { form.dataset.touched = "1"; });
    });

    if (params.get("name") && params.get("contact") && params.get("move") && validateStepOne()) {
      openMore();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.elements.company_website && form.elements.company_website.value) {
        form.hidden = true;
        if (success) success.hidden = false;
        return;
      }
      summary.hidden = true;
      if (!more.classList.contains("is-open")) {
        if (!validateStepOne()) {
          summary.hidden = false;
          summary.textContent = "Check the fields marked below.";
          return;
        }
        openMore();
        return;
      }
      if (!validateAll()) {
        summary.hidden = false;
        summary.textContent = "Check the fields marked below.";
        var bad = form.querySelector(".is-invalid input, .is-invalid select");
        if (bad) bad.focus();
        return;
      }

      var data = withSource(payload(), "quote_form");
      var submitBtn = form.querySelector("[type='submit']");
      if (submitBtn) submitBtn.disabled = true;

      function done(message) {
        form.hidden = true;
        if (success) {
          success.hidden = false;
          success.setAttribute("tabindex", "-1");
          var copy = success.querySelector("[data-success-copy]");
          if (copy) copy.textContent = message;
          success.focus();
        }
        if (typeof track === "function") track("generate_lead", { method: "quote_form", move_type: data.move });
      }

      if (DEMO) { done(DEMO_THANKS); return; }
      if (ENDPOINT) {
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        }).then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          done("Thank you. We have your survey request and will call you.");
        }).catch(function () {
          done("We could not send the form just now. Please call 01489 854875 or email hq@whiteandcompany.co.uk.");
        });
      } else {
        done("An email to hq@whiteandcompany.co.uk is ready with your survey request. Send it, and we will come back to you. If it did not open, call 01489 854875.");
        openMail(mailto(data));
      }
    });
  }

  /* Cookie consent. Analytics stays off until the visitor opts in. */
  var COOKIE_KEY = "pardy-analytics";
  var cookie = document.querySelector(".cookie");

  function readConsent() {
    try {
      var saved = localStorage.getItem(COOKIE_KEY);
      if (saved === "granted" || saved === "denied") return saved;
    } catch (e) {}
    var match = document.cookie.match(/(?:^|; )pardy-analytics=(granted|denied)(?:;|$)/);
    return match ? match[1] : null;
  }

  function storeConsent(value) {
    try { localStorage.setItem(COOKIE_KEY, value); } catch (e) {}
    document.cookie = "pardy-analytics=" + value + "; Path=/; Max-Age=15552000; SameSite=Lax";
  }

  function applyAnalytics(value) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: value === "granted" ? "granted" : "denied"
    });
  }

  var stored = readConsent();
  if (stored) applyAnalytics(stored);
  rememberVisit();
  countVisit();

  if (cookie) {
    var mainPanel = cookie.querySelector(".cookie-main");
    var prefsPanel = cookie.querySelector(".cookie-prefs");
    var analyticsInput = cookie.querySelector("[data-analytics]");
    var switchLabel = cookie.querySelector(".cookie-switch-label");

    function syncSwitch() {
      if (!analyticsInput || !switchLabel) return;
      var on = analyticsInput.checked;
      switchLabel.textContent = on ? "On" : "Off";
      analyticsInput.setAttribute("aria-label", on ? "Analytics on" : "Analytics off");
    }

    function reflectChoice() {
      if (!analyticsInput) return;
      analyticsInput.checked = readConsent() === "granted";
      syncSwitch();
    }

    function showMain() {
      if (mainPanel) mainPanel.hidden = false;
      if (prefsPanel) prefsPanel.hidden = true;
    }

    function showPrefs() {
      reflectChoice();
      if (mainPanel) mainPanel.hidden = true;
      if (prefsPanel) prefsPanel.hidden = false;
      if (analyticsInput) analyticsInput.focus();
    }

    function closeBanner() {
      cookie.hidden = true;
      showMain();
    }

    function choose(value) {
      storeConsent(value);
      applyAnalytics(value);
      rememberVisit();
      countVisit();
      closeBanner();
    }

    if (!stored) cookie.hidden = false;
    if (analyticsInput) analyticsInput.addEventListener("change", syncSwitch);

    cookie.querySelector("[data-accept]").addEventListener("click", function () {
      choose("granted");
    });
    cookie.querySelector("[data-reject]").addEventListener("click", function () {
      if (analyticsInput) analyticsInput.checked = false;
      syncSwitch();
      choose("denied");
    });
    var manageBtn = cookie.querySelector("[data-manage]");
    if (manageBtn) manageBtn.addEventListener("click", showPrefs);
    var backBtn = cookie.querySelector("[data-prefs-back]");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        showMain();
        if (manageBtn) manageBtn.focus();
      });
    }
    var saveBtn = cookie.querySelector("[data-save]");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        choose(analyticsInput && analyticsInput.checked ? "granted" : "denied");
      });
    }

    document.querySelectorAll("[data-cookie-settings]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showMain();
        cookie.hidden = false;
        var acceptBtn = cookie.querySelector("[data-accept]");
        if (acceptBtn) acceptBtn.focus();
      });
    });
  }

  if (document.querySelector(".sticky-bar")) document.body.classList.add("has-sticky");

  /* Talk to us: same behaviour as the homepage hero cards. */
  function dressTalkChat(bot) {
    dressEmbeddedChat(bot);
  }

  function mountTalkChat(slot) {
    if (!slot || slot.querySelector("smart-ai")) return;
    function place() {
      if (slot.querySelector("smart-ai")) return;
      var bot = document.createElement("smart-ai");
      bot.setAttribute("botid", document.body.dataset.chatBot || "");
      bot.setAttribute("data-chat-kind", "embedded");
      bot.setAttribute("apiPath", document.body.dataset.chatApi || "");
      // 6lists reads its server when the chat is created, before this attribute exists: give it the server
      // now, or its setup goes to the old server (smartai.6lists.com) and the chat is filed there.
      bot.apiPath = bot.getAttribute("apiPath");
      slot.appendChild(bot);
      dressTalkChat(bot);
    }
    if (window.customElements && customElements.get("smart-ai")) place();
    else if (window.customElements) customElements.whenDefined("smart-ai").then(place);
    else slot.textContent = "Live help could not open. Call 01489 854875.";
  }

  document.querySelectorAll("[data-talk-options]").forEach(function (grid) {
    var section = grid.closest("section") || grid.parentElement;
    if (!section) return;
    var panel = section.querySelector("[data-talk-panel]");
    var talkForm = section.querySelector("#talk-enquiry-form");
    var buttons = Array.prototype.slice.call(grid.querySelectorAll("[data-talk]"));
    var views = panel ? Array.prototype.slice.call(panel.querySelectorAll("[data-talk-view]")) : [];
    var back = panel && panel.querySelector("[data-talk-back]");

    function showTalk(key) {
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-talk") === key;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-expanded", on ? "true" : "false");
      });
      views.forEach(function (view) {
        view.classList.toggle("is-on", view.getAttribute("data-talk-view") === key);
      });
      if (panel) panel.classList.add("is-open");
      section.classList.add("is-chosen");
      if (key === "agent") mountTalkChat(section.querySelector("[data-talk-chat]"));
      if (key === "form") {
        var first = section.querySelector("#talk-first");
        if (first) first.focus();
      }
    }

    function closeTalk() {
      buttons.forEach(function (button) {
        button.classList.remove("is-on");
        button.setAttribute("aria-expanded", "false");
      });
      views.forEach(function (view) { view.classList.remove("is-on"); });
      if (panel) panel.classList.remove("is-open");
      section.classList.remove("is-chosen");
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var key = button.getAttribute("data-talk");
        if (key === "video" || !panel) return;
        if (button.classList.contains("is-on")) closeTalk();
        else showTalk(key);
      });
    });
    if (back) back.addEventListener("click", closeTalk);

    if (!talkForm) return;
    var talkSummary = talkForm.querySelector("[data-talk-summary]");
    var talkSuccess = section.querySelector("[data-talk-success]");

    function talkField(name) {
      var el = talkForm.elements[name];
      return el && el.closest ? el.closest(".field") : null;
    }

    function talkError(name, message) {
      var field = talkField(name);
      var slot = field && field.querySelector(".field-error");
      if (!field || !slot) return;
      slot.textContent = message || "";
      field.classList.toggle("is-invalid", Boolean(message));
      var input = talkForm.elements[name];
      if (input) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    }

    function talkMail(data) {
      var lines = [
        "Enquiry from the White & Company website",
        "",
        "First name: " + data.first_name,
        "Last name: " + data.last_name,
        "Email: " + data.email,
        "Phone: " + data.phone,
        "Enquiry: " + data.topic,
        "Message: " + (data.message || "Not given"),
        "Page: " + data.page
      ];
      return "mailto:hq@whiteandcompany.co.uk?subject=" + encodeURIComponent("Enquiry from the website") + "&body=" + encodeURIComponent(lines.join("\n"));
    }

    talkForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (talkForm.elements.company_website && talkForm.elements.company_website.value) {
        talkForm.hidden = true;
        if (talkSuccess) talkSuccess.hidden = false;
        return;
      }
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(talkForm.elements.email.value.trim());
      var phoneOk = talkForm.elements.phone.value.replace(/\D/g, "").length >= 10;
      var first = talkForm.elements.first_name.value.trim();
      var last = talkForm.elements.last_name.value.trim();
      var topic = talkForm.elements.topic.value;
      var consent = talkForm.elements.consent.checked;
      talkError("first_name", first ? "" : "Enter your first name.");
      talkError("last_name", last ? "" : "Enter your last name.");
      talkError("email", emailOk ? "" : "Enter an email address.");
      talkError("phone", phoneOk ? "" : "Enter a phone number.");
      talkError("topic", topic ? "" : "Choose an enquiry type.");
      talkError("consent", consent ? "" : "Tick the box so we can contact you.");
      if (talkSummary) talkSummary.hidden = true;
      if (!first || !last || !emailOk || !phoneOk || !topic || !consent) {
        if (talkSummary) {
          talkSummary.hidden = false;
          talkSummary.textContent = "Check the fields marked below.";
        }
        var bad = talkForm.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
        if (bad) bad.focus();
        return;
      }
      var data = {
        first_name: first,
        last_name: last,
        email: talkForm.elements.email.value.trim(),
        phone: talkForm.elements.phone.value.trim(),
        topic: topic,
        message: talkForm.elements.message.value.trim(),
        consent: true,
        page: location.pathname
      };
      withSource(data, "talk_form");
      var submitBtn = talkForm.querySelector("[type='submit']");
      if (submitBtn) submitBtn.disabled = true;

      function talkDone(message) {
        talkForm.hidden = true;
        if (talkSuccess) {
          talkSuccess.hidden = false;
          var copy = talkSuccess.querySelector("[data-talk-success-copy]");
          if (copy) copy.textContent = message;
          talkSuccess.focus();
        }
        if (typeof track === "function") track("generate_lead", { method: "talk_form", move_type: data.topic });
      }

      if (DEMO) { talkDone(DEMO_THANKS); return; }
      if (ENDPOINT) {
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        }).then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          talkDone("Thank you. We have your enquiry and will call you.");
        }).catch(function () {
          talkDone("We could not send the form just now. Please call 01489 854875 or email hq@whiteandcompany.co.uk.");
        });
      } else {
        talkDone("An email to hq@whiteandcompany.co.uk is ready with your enquiry. Send it, and we will come back to you. If it did not open, call 01489 854875.");
        openMail(talkMail(data));
      }
    });
  });

  /* The forms on the quote pages: the same checks and sending as "Fill in a form", with the page's own fields in the message. */
  document.querySelectorAll("[data-quote-request]").forEach(function (qr) {
    var qrSummary = qr.querySelector("[data-qr-summary]");
    var qrSuccess = qr.parentNode.querySelector("[data-qr-success]");
    function qrError(name, message) {
      var field = qr.elements[name].closest(".field");
      var line = field.querySelector(".field-error");
      field.classList.toggle("is-invalid", !!message);
      qr.elements[name].setAttribute("aria-invalid", message ? "true" : "false");
      if (line) line.textContent = message;
      return !message;
    }
    qr.addEventListener("submit", function (event) {
      event.preventDefault();
      function value(name) { return qr.elements[name].value.trim(); }
      function qrDone(message) {
        qr.hidden = true;
        qrSuccess.hidden = false;
        qrSuccess.querySelector("[data-qr-copy]").textContent = message;
        qrSuccess.focus();
      }
      if (value("company_website")) { qrDone(""); return; }
      var ok = [
        qrError("first_name", value("first_name") ? "" : "Enter your first name."),
        qrError("last_name", value("last_name") ? "" : "Enter your last name."),
        qrError("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")) ? "" : "Enter an email address."),
        qrError("phone", value("phone").replace(/\D/g, "").length >= 10 ? "" : "Enter a phone number."),
        qr.elements.moving_from ? qrError("moving_from", value("moving_from") ? "" : "Enter where you are moving from.") : true,
        qr.elements.moving_to ? qrError("moving_to", value("moving_to") ? "" : "Enter where you are moving to.") : true,
        qrError("consent", qr.elements.consent.checked ? "" : "Tick the box so we can contact you.")
      ].every(Boolean);
      qrSummary.hidden = ok;
      if (!ok) {
        var bad = qr.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
        if (bad) bad.focus();
        return;
      }
      var lines = [];
      qr.querySelectorAll("[data-qr-extra]").forEach(function (el) {
        var v = el.type === "checkbox" ? (el.checked ? "Yes" : "No") : el.value.trim();
        if (v) lines.push(el.getAttribute("data-qr-extra").replace(/\*/g, "") + ": " + v);
      });
      if (qr.elements.title && qr.elements.title.value) lines.unshift("Title: " + qr.elements.title.value);
      var data = withSource({
        first_name: value("first_name"), last_name: value("last_name"), email: value("email"), phone: value("phone"),
        topic: qr.getAttribute("data-topic"), message: lines.join("\n"), consent: true, page: location.pathname
      }, "quote_page");
      if (DEMO) { qrDone(DEMO_THANKS); return; }
      var send = qr.querySelector("[type='submit']");
      if (send) send.disabled = true;
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        if (typeof track === "function") track("generate_lead", { method: "quote_page", move_type: data.topic });
        qrDone("Thank you. We have your request and will call you.");
      }).catch(function () {
        qrDone("We could not send the form just now. Please call 01489 854875 or email hq@whiteandcompany.co.uk.");
      });
    });
  });

  /* AI chat in the office's enquiry record (the FutureNet Dashboard). The chats
     (SmartAI: the pop-up in the footer and the one on the page) say each message
     on the page; this watches them and sends, through /chat-dashboard.php:
     - that a conversation happened, with the page and where the visitor came
       from (as with the forms), but nothing they said
     - once the visitor types a phone number or email: those details and the
       conversation, so it's an enquiry there too (deleted after 30 days)
     6lists still emails the office as before. Nothing here affects the chat. */
  var CHAT_ENDPOINT = window.PARDY_CHAT_ENDPOINT || "/wc-preview-eve/no-server/chat-dashboard.php";
  var CHAT_MAX_MESSAGES = 200;
  var CHAT_MAX_CHARS = 50000;
  var chats = typeof WeakMap === "function" ? new WeakMap() : null;

  function chatId() {
    if (window.crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    var b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  /* A message as plain text: the bot's come as HTML or Markdown. Parsed inertly (nothing in it runs). */
  function chatText(content) {
    var text = String(content == null ? "" : content);
    try {
      text = new DOMParser().parseFromString(text, "text/html").body.textContent || "";
    } catch (e) {}
    return text
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/(\*\*|__|`)/g, "")
      .replace(/^#+\s*/gm, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, 2000);
  }

  function chatPhone(text) {
    var found = "";
    (text.match(/\+?\d[\d\s().-]{8,}\d/g) || []).some(function (candidate) {
      var digits = candidate.replace(/\D/g, "");
      if ((digits.charAt(0) === "0" && digits.length >= 10 && digits.length <= 11) || (digits.indexOf("44") === 0 && digits.length >= 11 && digits.length <= 12)) {
        found = candidate.trim();
        return true;
      }
      return false;
    });
    return found;
  }

  /* What the visitor has given: an email, a phone number and a postcode wherever
     they appear, and the answers to the chat's own questions, read by the
     question each answers (it asks in turn for a name, when they're moving, the
     addresses they're moving from and to, and which survey they'd like). The
     postcode is the one they're moving from, when they give it. */
  /* The survey chosen, recorded as the survey form records it: home, video or form. */
  function chatSurvey(answer) {
    if (/video/i.test(answer)) return "video";
    if (/in.?person|in.?home|home visit|at home|visit/i.test(answer)) return "home";
    if (/inventory|self.?complet|\bform\b|\blist\b/i.test(answer)) return "form";
    return "";
  }

  function chatDetails(messages) {
    var out = {};
    var fromPostcode = "";
    messages.forEach(function (m, i) {
      if (m.from !== "visitor") return;
      var asked = i > 0 && messages[i - 1].from === "bot" ? messages[i - 1].text : "";
      var answer = m.text.replace(/\s+/g, " ").trim();
      var email = answer.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (email && !out.email) out.email = email[0];
      var phone = chatPhone(answer);
      if (phone && !out.phone) out.phone = phone;
      var postcode = answer.match(/\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/i);
      var pc = postcode ? (postcode[1] + " " + postcode[2]).toUpperCase() : "";
      if (pc && !out.postcode) out.postcode = pc;
      if (/\bname\b/i.test(asked) && !out.name) {
        var name = answer.split(/,/)[0].replace(/^(my name is|my name's|i am|i'm|it's|its|this is)\s+/i, "").replace(/[.!]+$/, "").trim();
        if (name && name.length <= 60 && !/[\d@]/.test(name) && name.split(/\s+/).length <= 4) out.name = name;
      }
      if (/\bwhen\b[^?]*\bmov(e|ing)\b|\bmov(e|ing) date\b/i.test(asked) && !out.move_date) out.move_date = answer.slice(0, 20);
      if (/\bmov(e|ing) from\b/i.test(asked)) {
        if (pc) fromPostcode = pc;
      } else if (/\bmov(e|ing) to\b|\bwhere\b[^?]*\b(moving|relocating|going)\b/i.test(asked) && !out.move_to) {
        out.move_to = answer.slice(0, 160);
      }
      if (/\bsurvey\b/i.test(asked) && !out.survey_type) out.survey_type = chatSurvey(answer);
    });
    if (fromPostcode) out.postcode = fromPostcode;
    if (!out.survey_type) delete out.survey_type;
    return out;
  }

  function chatSend(state, urgent) {
    clearTimeout(state.timer);
    state.timer = null;
    var messages = state.messages.slice(-CHAT_MAX_MESSAGES);
    var visitorMessages = messages.filter(function (m) { return m.from === "visitor"; }).length;
    if (!visitorMessages) return;
    var details = chatDetails(messages);
    var data = withSource({ conversation_id: state.id, bot: state.bot, page: location.pathname, visitor_messages: visitorMessages }, "chat_" + state.bot);
    if (details.email || details.phone) {
      while (messages.length > 1 && JSON.stringify(messages).length > CHAT_MAX_CHARS) messages.shift();
      if (details.survey_type) data.survey_type = details.survey_type;
      delete details.survey_type;
      data.details = details;
      data.transcript = messages;
    }
    var body = JSON.stringify(data);
    if (body === state.lastSent) return;
    state.lastSent = body;
    try {
      fetch(CHAT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: urgent && body.length < 60000 }).catch(function () {});
    } catch (e) {}
  }

  /* The conversation as the chat window shows it. 6lists' updated script (smartaidemo) streams each
     reply into the window without adding it to the list of messages it reports, so that list has
     only the greeting and the visitor's messages. Null if the window can't be read. */
  function chatOnScreen(bot) {
    var list = bot.shadowRoot && bot.shadowRoot.getElementById("chatMessages");
    if (!list) return null;
    var out = [];
    Array.prototype.forEach.call(list.querySelectorAll(".message"), function (row) {
      var content = row.querySelector(".message-content");
      if (!content) return; // the typing dots, before a reply starts
      var copy = content.cloneNode(true);
      Array.prototype.forEach.call(copy.querySelectorAll(".message-time, script, style, button"), function (el) { el.remove(); });
      var text = chatText(copy.innerHTML);
      if (text) out.push({ from: row.classList.contains("user") ? "visitor" : "bot", text: text });
    });
    return out.length ? out : null;
  }

  /* Replies arrive after the visitor's message: send again once one has stopped changing. */
  function chatWatchReplies(bot, state) {
    if (state.observer || typeof MutationObserver !== "function") return;
    var list = bot.shadowRoot && bot.shadowRoot.getElementById("chatMessages");
    if (!list) return;
    state.observer = new MutationObserver(function () {
      var now = chatOnScreen(bot);
      if (!now) return;
      state.messages = now;
      clearTimeout(state.timer);
      state.timer = setTimeout(function () { chatSend(state, false); }, 2500);
    });
    state.observer.observe(list, { childList: true, subtree: true, characterData: true });
  }

  document.addEventListener(
    "message",
    function (e) {
      var bot = e.target;
      if (!chats || !bot || bot.tagName !== "SMART-AI" || !e.detail || !Array.isArray(e.detail.messages)) return;
      /* Which chat: the card and homepage chat are marked when main.js makes them; the corner pop-up is the one in the
         footer. (This used to look the chat up by R.H. Pardy's bot ids, so other sites' chats never reached the dashboard.) */
      var kind = bot.getAttribute("data-chat-kind") || (bot.closest(".site-footer") ? "popup" : "");
      if (!kind) return;
      var state = chats.get(bot);
      if (!state) {
        state = { id: chatId(), bot: kind, messages: [], timer: null, lastSent: "" };
        chats.set(bot, state);
      }
      state.messages = chatOnScreen(bot) || e.detail.messages
        .map(function (m) { return { from: m.isUser ? "visitor" : "bot", text: chatText(m.content) }; })
        .filter(function (m) { return m.text; });
      clearTimeout(state.timer);
      state.timer = setTimeout(function () { chatSend(state, false); }, 2500);
      chatWatchReplies(bot, state);
      if (!state.watching) {
        state.watching = true;
        window.addEventListener("pagehide", function () { if (state.timer) chatSend(state, true); });
      }
    },
    true
  );

  var callFab = document.querySelector("[data-call-fab]");
  if (callFab) {
    var callBtn = callFab.querySelector("[data-call-toggle]");
    var callPanel = callFab.querySelector("[data-call-panel]");
    function setCallOpen(open) {
      callFab.classList.toggle("is-open", open);
      callBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) callPanel.removeAttribute("inert");
      else callPanel.setAttribute("inert", "");
    }
    callBtn.addEventListener("click", function () {
      setCallOpen(!callFab.classList.contains("is-open"));
    });
    document.addEventListener("click", function (event) {
      if (!callFab.contains(event.target)) setCallOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setCallOpen(false);
    });
  }
})();
