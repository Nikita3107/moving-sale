/*
 * Moving Sale — renders every item in data/items.json.
 * Regular updates never need changes here: edit data/items.json and the photos/ folder.
 */
(function () {
  "use strict";

  var DATA_URL = "data/items.json";
  var PHOTO_DIR = "photos/";

  var itemsEl = document.getElementById("items");

  // ---------- Helpers ----------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function clean(value) {
    if (value == null) return "";
    return String(value).trim();
  }

  function isSold(value) {
    var s = clean(value).toLowerCase().replace(/[\s_-]+/g, "");
    return s === "sold" || s === "soldout";
  }

  function formatPrice(value) {
    var n = Number(String(value == null ? "" : value).replace(/[^0-9.]/g, ""));
    if (!clean(value) || !isFinite(n)) return "";
    return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  function formatDate(value) {
    var s = clean(value);
    if (!s) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return s; // show free text like "Mid December" as is
    var date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (isNaN(date)) return s;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date <= today) return "Now";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function safeUrl(value) {
    var s = clean(value);
    if (!s) return "";
    try {
      var url = new URL(s);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (e) {
      return "";
    }
  }

  function photoList(value) {
    // Accept an array (preferred) or a semicolon-separated string.
    var list = Array.isArray(value) ? value : clean(value).split(";");
    return list.map(clean).filter(Boolean);
  }

  function photoSrc(name) {
    if (/^https?:\/\//i.test(name)) return name;
    return PHOTO_DIR + name.split("/").map(encodeURIComponent).join("/");
  }

  function hostname(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
  }

  var WHATSAPP_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.42 9.42 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.32 11.32 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2.01.52 3.97 1.52 5.69L.55 23.6l6.04-1.58a11.37 11.37 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05z"/></svg>';

  // ---------- Gallery ----------

  function buildGallery(item, photos, eager) {
    var gallery = el("div", "gallery");
    var stage = el("div", "stage");
    var track = el("div", "track");
    track.setAttribute("tabindex", "0");
    track.setAttribute("aria-label", item.name + " photos");
    stage.appendChild(track);
    gallery.appendChild(stage);

    if (!photos.length) {
      var empty = el("div", "slide");
      empty.appendChild(el("div", "photo-missing", "Photos coming soon"));
      track.appendChild(empty);
      return gallery;
    }

    var thumbsWrap = el("div", "thumbs");
    var thumbs = [];
    var counter = el("div", "counter");
    var prev = el("button", "nav prev", "‹");
    var next = el("button", "nav next", "›");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous photo");
    next.setAttribute("aria-label", "Next photo");

    photos.forEach(function (name, i) {
      var slide = el("div", "slide");
      var img = el("img");
      img.src = photoSrc(name);
      img.alt = item.name + " — photo " + (i + 1) + " of " + photos.length;
      img.loading = eager && i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () {
        slide.replaceChildren(el("div", "photo-missing", "Photo unavailable"));
      });
      slide.appendChild(img);
      track.appendChild(slide);

      if (photos.length > 1) {
        var thumb = el("button", "thumb");
        thumb.type = "button";
        thumb.setAttribute("aria-label", "Show photo " + (i + 1));
        var timg = el("img");
        timg.src = photoSrc(name);
        timg.alt = "";
        timg.loading = "lazy";
        timg.decoding = "async";
        timg.addEventListener("error", function () { thumb.classList.add("broken"); });
        thumb.appendChild(timg);
        thumb.addEventListener("click", function () { go(i); });
        thumbs.push(thumb);
        thumbsWrap.appendChild(thumb);
      }
    });

    var current = 0;

    function go(index) {
      index = Math.max(0, Math.min(photos.length - 1, index));
      track.scrollTo({ left: index * track.clientWidth });
      update(index);
    }

    function update(index) {
      current = index;
      counter.textContent = index + 1 + " / " + photos.length;
      prev.disabled = index === 0;
      next.disabled = index === photos.length - 1;
      thumbs.forEach(function (t, i) {
        t.setAttribute("aria-current", i === index ? "true" : "false");
      });
      var active = thumbs[index];
      if (active) {
        var left = active.offsetLeft - thumbsWrap.offsetLeft;
        if (left < thumbsWrap.scrollLeft || left + active.offsetWidth > thumbsWrap.scrollLeft + thumbsWrap.clientWidth) {
          thumbsWrap.scrollTo({ left: left - 8, behavior: "smooth" });
        }
      }
    }

    // Native scroll-snap handles touch swipes; keep the counter in sync.
    var ticking = false;
    track.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var w = track.clientWidth;
        if (!w) return;
        var index = Math.round(track.scrollLeft / w);
        if (index !== current) update(index);
      });
    }, { passive: true });

    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    });

    // Keep the current photo in place when the slider is resized or re-shown in a tab.
    function realign() {
      if (!track.clientWidth) return;
      track.style.scrollBehavior = "auto";
      track.scrollLeft = current * track.clientWidth;
      track.style.scrollBehavior = "";
    }
    if (window.ResizeObserver) new ResizeObserver(realign).observe(track);
    else window.addEventListener("resize", realign);

    if (photos.length > 1) {
      prev.addEventListener("click", function () { go(current - 1); });
      next.addEventListener("click", function () { go(current + 1); });
      stage.appendChild(prev);
      stage.appendChild(next);
      stage.appendChild(counter);
      gallery.appendChild(thumbsWrap);
    }
    update(0);
    return gallery;
  }

  // ---------- Item ----------

  function buildItem(raw, index, settings) {
    var item = {
      id: clean(raw.id),
      name: clean(raw.name) || "Untitled item",
      description: clean(raw.description),
      price: formatPrice(raw.price),
      availableFrom: formatDate(raw.available_from),
      age: clean(raw.age),
      sold: isSold(raw.availability),
      productUrl: safeUrl(raw.product_url),
      photos: photoList(raw.photos)
    };

    var section = el("article", "item" + (item.sold ? " is-sold" : ""));
    if (item.id) section.id = item.id;

    section.appendChild(buildGallery(item, item.photos, index < 2));

    var details = el("div", "details");
    details.appendChild(el("span", "badge " + (item.sold ? "sold" : "available"), item.sold ? "Sold" : "Available"));
    details.appendChild(el("h2", null, item.name));
    details.appendChild(el("p", "price", item.price || "Price on request"));

    if (item.description) details.appendChild(el("p", "description", item.description));

    var facts = el("dl", "facts");
    function fact(label, value) {
      if (!value) return;
      facts.appendChild(el("dt", null, label));
      facts.appendChild(el("dd", null, value));
    }
    fact("Age", item.age);
    fact("Available from", item.availableFrom);
    fact("Status", item.sold ? "Sold" : "Available");
    details.appendChild(facts);

    var actions = el("div", "actions");
    var phone = clean(settings.whatsapp_number).replace(/[^0-9]/g, "");

    if (item.sold) {
      actions.appendChild(el("p", "sold-note", "This item has found a new home."));
    } else if (phone) {
      var message = "Hi, I'm interested in the " + item.name +
        (item.price ? " listed for " + item.price : "") + ". Is it still available?";
      var btn = el("a", "btn-whatsapp");
      btn.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
      btn.target = "_blank";
      btn.rel = "noopener";
      btn.innerHTML = WHATSAPP_ICON;
      btn.appendChild(document.createTextNode("Enquire on WhatsApp"));
      actions.appendChild(btn);
    }

    if (item.productUrl) {
      var link = el("a", "original-link", "View original listing" + (hostname(item.productUrl) ? " on " + hostname(item.productUrl) : "") + " ↗");
      link.href = item.productUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.appendChild(link);
    }

    if (actions.children.length) details.appendChild(actions);
    section.appendChild(details);
    return section;
  }

  // ---------- Page ----------

  function applySettings(settings, items) {
    function setText(id, value) {
      var node = document.getElementById(id);
      if (node && clean(value)) { node.textContent = clean(value); node.hidden = false; }
    }
    setText("site-title", settings.title);
    setText("site-heading", settings.heading);
    setText("site-intro", settings.intro);
    setText("site-footer", settings.footer);
    if (clean(settings.location)) setText("site-location", "📍 " + clean(settings.location));
    if (clean(settings.title)) document.title = clean(settings.title);

    var sold = items.filter(function (i) { return isSold(i && i.availability); }).length;
    var available = items.length - sold;
    setText("site-summary", available + " available" + (sold ? " · " + sold + " sold" : ""));
  }

  function showError(message) {
    itemsEl.replaceChildren(el("p", "status-message error", message));
  }

  function render(data) {
    // Accept either { settings, items: [...] } or a bare array of items.
    var settings = (data && !Array.isArray(data) && data.settings) || {};
    var items = Array.isArray(data) ? data : (data && data.items) || [];

    applySettings(settings, items);

    if (!items.length) {
      showError("No items listed yet — check back soon.");
      return;
    }

    // Build every item once; tabs only choose which ones are on the page.
    var categories = categoryList(settings);
    var entries = [];
    items.forEach(function (raw, i) {
      if (!raw || typeof raw !== "object") return;
      try {
        entries.push({
          category: categoryOf(raw, categories),
          sold: isSold(raw.availability),
          node: buildItem(raw, i, settings)
        });
      } catch (err) {
        console.error("Could not render item", raw, err);
      }
    });

    buildTabs(entries, categories);

    // #kitchen opens that tab; #ITEM001 jumps to that item.
    var hash = decodeURIComponent(location.hash.slice(1));
    var hashCategory = categories.filter(function (c) { return slug(c) === hash.toLowerCase(); })[0];
    showCategory(hashCategory || ALL, false);
    if (hash && !hashCategory) {
      var target = document.getElementById(hash);
      if (target) target.scrollIntoView();
    }
  }

  // ---------- Categories ----------

  var ALL = "All";
  var DEFAULT_CATEGORIES = ["Kitchen", "Furniture", "Electronics", "Decoration", "Others"];
  var currentEntries = [];
  var currentCategory = ALL;
  var availableOnly = false;
  var tabButtons = {};
  var tabCounts = {};

  function slug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  function categoryList(settings) {
    var list = Array.isArray(settings.categories) ? settings.categories.map(clean).filter(Boolean) : [];
    list = list.length ? list : DEFAULT_CATEGORIES.slice();
    if (list.indexOf("Others") === -1) list.push("Others");
    return list;
  }

  // Match case-insensitively; anything missing or unknown goes to "Others".
  function categoryOf(raw, categories) {
    var value = clean(raw.category).toLowerCase();
    return categories.filter(function (c) { return c.toLowerCase() === value; })[0] || "Others";
  }

  function countFor(name, onlyAvailable) {
    return currentEntries.filter(function (e) {
      if (onlyAvailable && e.sold) return false;
      return name === ALL || e.category === name;
    }).length;
  }

  function updateTabCounts() {
    Object.keys(tabCounts).forEach(function (name) {
      tabCounts[name].textContent = String(countFor(name, availableOnly));
    });
  }

  function buildTabs(entries, categories) {
    currentEntries = entries;
    tabButtons = {};
    tabCounts = {};
    var tabsEl = document.getElementById("tabs");
    var inner = el("div", "tabs-inner");
    var hasSold = entries.some(function (e) { return e.sold; });
    var tabCount = 0;

    // "All" first, then only categories that have items.
    [ALL].concat(categories).forEach(function (name) {
      var n = countFor(name, false);
      if (!n) return;
      var tab = el("button", "tab", name);
      tab.type = "button";
      tab.setAttribute("role", "tab");
      var badge = el("span", "count", String(n));
      tab.appendChild(badge);
      tab.addEventListener("click", function () { showCategory(name, true); });
      tabButtons[name] = tab;
      tabCounts[name] = badge;
      inner.appendChild(tab);
      tabCount += 1;
    });

    if (hasSold) {
      var toggle = el("button", "filter-toggle");
      toggle.type = "button";
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", "false");
      toggle.appendChild(el("span", "filter-switch"));
      toggle.appendChild(document.createTextNode("Available only"));
      toggle.addEventListener("click", function () {
        availableOnly = !availableOnly;
        toggle.setAttribute("aria-checked", availableOnly ? "true" : "false");
        updateTabCounts();
        showCategory(currentCategory, false);
      });
      inner.appendChild(toggle);
    }

    tabsEl.replaceChildren(inner);
    tabsEl.hidden = tabCount < 3 && !hasSold; // hide only when there's a single category and nothing to filter
  }

  function showCategory(name, fromClick) {
    if (!tabButtons[name]) name = ALL;
    currentCategory = name;
    Object.keys(tabButtons).forEach(function (key) {
      tabButtons[key].setAttribute("aria-selected", key === name ? "true" : "false");
    });

    var fragment = document.createDocumentFragment();
    var shown = 0;
    currentEntries.forEach(function (e) {
      if (availableOnly && e.sold) return;
      if (name === ALL || e.category === name) {
        fragment.appendChild(e.node);
        shown += 1;
      }
    });

    if (!shown) {
      var emptyMsg = name === ALL
        ? "All items have been sold."
        : "All items in " + name + " have been sold.";
      fragment.appendChild(el("p", "status-message", emptyMsg));
    }

    itemsEl.replaceChildren(fragment); // keeps the image/details alternation per tab

    if (fromClick) {
      history.replaceState(null, "", name === ALL ? location.pathname + location.search : "#" + slug(name));
      var tabsEl = document.getElementById("tabs");
      if (tabsEl.getBoundingClientRect().top <= 0) tabsEl.scrollIntoView();
      tabButtons[name].scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  fetch(DATA_URL, { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    })
    .then(function (text) {
      var data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        console.error(err);
        showError("The item list (data/items.json) has a formatting error. Check for a missing comma or quote. Details: " + err.message);
        return;
      }
      render(data);
    })
    .catch(function (err) {
      console.error(err);
      showError("Couldn't load the item list. Please refresh the page in a moment.");
    });
})();
