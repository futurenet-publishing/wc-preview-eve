/* v2: stat count-up, branches ticker pause, review dots. Runs after main.js. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Count the figures up once, when they first come into view. The final number is in the HTML. */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    var run = function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10);
      var start = performance.now();
      var duration = 1200;
      el.style.minWidth = el.offsetWidth + "px";
      function frame(now) {
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(end * eased));
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = String(end);
      }
      el.textContent = "0";
      requestAnimationFrame(frame);
    };
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        seen.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { seen.observe(el); });
  }

  /* Areas ticker: a button pauses and restarts it (hover and focus also pause it, in CSS). */
  document.querySelectorAll("[data-ticker]").forEach(function (ticker) {
    var toggle = ticker.querySelector("[data-ticker-toggle]");
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      var paused = ticker.classList.toggle("is-paused");
      toggle.setAttribute("aria-label", toggle.getAttribute(paused ? "data-label-play" : "data-label-pause"));
    });
  });

  /* Review dots: one per position of the carousel in main.js, which they drive through its own buttons. */
  var reviews = document.querySelector("[data-reviews]");
  var dotsBox = reviews && reviews.querySelector("[data-review-dots]");
  if (dotsBox) {
    var track = reviews.querySelector(".reviews-track");
    var next = reviews.querySelector("[data-reviews-next]");
    var prev = reviews.querySelector("[data-reviews-prev]");
    var cards = track.children;
    var GAP = 16;

    var perView = function () {
      if (window.matchMedia("(min-width: 1080px)").matches) return 3;
      if (window.matchMedia("(min-width: 720px)").matches) return 2;
      return 1;
    };
    var positions = function () { return Math.max(1, cards.length - perView() + 1); };
    var currentIndex = function () {
      var match = /translateX\((-?[\d.]+)px\)/.exec(track.style.transform || "");
      var step = cards[0] ? cards[0].getBoundingClientRect().width + GAP : 1;
      return match ? Math.round(-parseFloat(match[1]) / step) : 0;
    };
    var build = function () {
      dotsBox.innerHTML = "";
      for (var i = 0; i < positions(); i += 1) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "r-dot";
        dot.setAttribute("aria-label", "Show review " + (i + 1));
        dot.setAttribute("data-index", String(i));
        dotsBox.appendChild(dot);
      }
      paint();
    };
    var paint = function () {
      var at = currentIndex();
      Array.prototype.forEach.call(dotsBox.children, function (dot, i) {
        if (i === at) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    };
    dotsBox.addEventListener("click", function (event) {
      var dot = event.target.closest(".r-dot");
      if (!dot) return;
      var target = parseInt(dot.getAttribute("data-index"), 10);
      var diff = target - currentIndex();
      var button = diff > 0 ? next : prev;
      for (var i = 0; i < Math.abs(diff); i += 1) button.click();
    });
    new MutationObserver(paint).observe(track, { attributes: true, attributeFilter: ["style"] });
    var last = positions();
    window.addEventListener("resize", function () {
      if (positions() !== last) { last = positions(); build(); }
    });
    build();
  }

  /* Reviews longer than five lines are clamped, with a button to show the rest. */
  var quotes = document.querySelectorAll(".review-card blockquote");
  if (quotes.length) {
    var setUp = function (quote) {
      var text = quote.querySelector("p");
      var button = quote.querySelector(".r-more");
      if (!text) return;
      if (quote.classList.contains("is-expanded")) return;
      text.classList.add("is-clamped");
      var long = text.scrollHeight > text.clientHeight + 2;
      if (!long) {
        text.classList.remove("is-clamped");
        if (button) button.hidden = true;
        return;
      }
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "r-more";
        button.setAttribute("aria-expanded", "false");
        button.textContent = "Read more";
        button.addEventListener("click", function () {
          var open = quote.classList.toggle("is-expanded");
          text.classList.toggle("is-clamped", !open);
          button.setAttribute("aria-expanded", open ? "true" : "false");
          button.textContent = open ? "Read less" : "Read more";
        });
        quote.appendChild(button);
      }
      button.hidden = false;
    };
    var checkAll = function () { quotes.forEach(setUp); };
    checkAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkAll);
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(checkAll, 150);
    });
  }
})();
