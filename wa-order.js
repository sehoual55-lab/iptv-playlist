/* wa-order.js v36 (2026-12-17, wa-only) - no checkout any more: every buy / order / plan button opens WhatsApp with
   "Hi, I want the {Pack} plan ({price}), how can I pay? (iptv-playlist.site)" (in the page's language). General WhatsApp links stay as they are.
   Old checkout links (/checkout/, /order ...) are rewritten to the WhatsApp link; the old checkout pages redirect to WhatsApp. */
(function () {
  "use strict";
  if (window.SPWA) return;
  var CFG = {"num":"16615413954","cur":"$","lang":"en","rule":0.9,"plans":{"Monthly":["Monthly",14.99,"$"],"Basic":["Basic",39.99,"$"],"Standard":["Standard",69.99,"$"],"Premium":["Premium",99.99,"$"]},"alias":{"quarterly":"Basic","semiannual":"Standard","annual":"Premium","yearly":"Premium","year":"Premium","month":"Monthly","monthly":"Monthly","basic":"Basic","standard":"Standard","premium":"Premium"},"months":{"1":"Monthly","3":"Basic","6":"Standard","12":"Premium"}};
  var NUM = String(window.WA_ORDER_NUMBER || CFG.num);
  /* the browser's own window.open, kept before sp-wa-lang wraps it: the order message stays in the site's language (owner, 2026-12-17) */
  var NOPEN = window.open;
  var T = {
    en: ["Hi, I want the {p} plan{d} ({t}), how can I pay? (iptv-playlist.site)", "Hi, I want an IPTV subscription, how can I pay? (iptv-playlist.site)", " · {n} devices"],
    fr: ["Bonjour, je veux le plan {p}{d} ({t}), comment je peux payer ? (iptv-playlist.site)", "Bonjour, je veux un abonnement IPTV, comment je peux payer ? (iptv-playlist.site)", " · {n} appareils"],
    de: ["Hallo, ich möchte das Paket {p}{d} ({t}), wie kann ich bezahlen? (iptv-playlist.site)", "Hallo, ich möchte ein IPTV-Abo, wie kann ich bezahlen? (iptv-playlist.site)", " · {n} Geräte"],
    es: ["Hola, quiero el plan {p}{d} ({t}), ¿cómo puedo pagar? (iptv-playlist.site)", "Hola, quiero una suscripción IPTV, ¿cómo puedo pagar? (iptv-playlist.site)", " · {n} dispositivos"],
    it: ["Ciao, voglio il piano {p}{d} ({t}), come posso pagare? (iptv-playlist.site)", "Ciao, voglio un abbonamento IPTV, come posso pagare? (iptv-playlist.site)", " · {n} dispositivi"],
    pt: ["Olá, quero o plano {p}{d} ({t}), como posso pagar? (iptv-playlist.site)", "Olá, quero uma assinatura IPTV, como posso pagar? (iptv-playlist.site)", " · {n} dispositivos"],
    tr: ["Merhaba, {p} paketini{d} ({t}) istiyorum, nasıl ödeme yapabilirim? (iptv-playlist.site)", "Merhaba, bir IPTV aboneliği istiyorum, nasıl ödeme yapabilirim? (iptv-playlist.site)", " · {n} cihaz"],
    ar: ["مرحبًا، أريد باقة {p}{d} ({t})، كيف يمكنني الدفع؟", "مرحبًا، أريد اشتراك IPTV، كيف يمكنني الدفع؟", " · {n} أجهزة"]
  };
  function lang() {
    var l = (document.documentElement.getAttribute("lang") || CFG.lang || "en").slice(0, 2).toLowerCase();
    return T[l] ? l : "en";
  }
  function fill(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return o[k] == null ? "" : o[k]; }); }
  function money(v, cur) {
    cur = cur || CFG.cur || "$";
    var l = lang(), s = v.toFixed(2);
    if (cur === "$" || cur === "£" || cur === "CA$" || l === "en") return cur + s;
    return s.replace(".", ",") + " " + cur;
  }
  function msg(name, n, price) {
    var t = T[lang()];
    if (!name) return t[1];
    return fill(t[0], { p: name, d: n > 1 ? fill(t[2], { n: n }) : "", t: price });
  }
  function url(text) { return "https://wa.me/" + NUM + "?text=" + encodeURIComponent(text); }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[_+]/g, " ")
      .replace(/\b(pack|plan|plano|piano|paket|package|offre|offer|formule|forfait|abonnement|subscription|tarif)\b/g, " ")
      .replace(/\s+-\s+.*$/, "").replace(/\s+/g, " ").trim();
  }
  /* a plan key from a word like "Premium", "gold", "6-months", "annual" */
  function planKey(raw) {
    if (!raw) return "";
    var s = norm(raw), P = CFG.plans, A = CFG.alias || {};
    for (var k in P) if (k.toLowerCase() === s || P[k][0].toLowerCase() === s) return k;
    if (A[s]) return A[s];
    var w = s.split(/[\s-]+/);
    for (var i = 0; i < w.length; i++) { if (A[w[i]]) return A[w[i]]; for (var k2 in P) if (k2.toLowerCase() === w[i]) return k2; }
    var m = s.match(/(\d+)\s*-?\s*(m\b|mo|month|months|mois|monate|meses|mesi)/) || s.match(/^(\d+)$/);
    if (m && CFG.months && CFG.months[m[1]]) return CFG.months[m[1]];
    return "";
  }
  function total(k, n) {
    var p = CFG.plans[k], b = p[1];
    if (n <= 1) return b;
    if (p[3] === "lg") return Math.round(b * (1 + (n - 1) * 0.85) * 100 + 1e-6) / 100;
    return Math.round(b * (1 + (n - 1) * (CFG.rule || 0.9))) - 0.01;
  }
  function linkFor(raw, n, opt) {
    opt = opt || {};
    n = Math.max(1, Math.min(10, parseInt(n, 10) || 1));
    var k = planKey(raw);
    if (opt.name && opt.price) return url(msg(opt.name, n, opt.price));
    if (!k) return url(msg("", 1, ""));
    var p = CFG.plans[k];
    return url(msg(p[0], n, money(total(k, n), p[2])));
  }
  function param(href, names) {
    if (!href || href.indexOf("?") < 0) return "";
    try { var u = new URL(href, location.href); for (var i = 0; i < names.length; i++) { var v = u.searchParams.get(names[i]); if (v) return v; } } catch (e) {}
    return "";
  }
  var PLANP = ["plan", "pack", "package", "packs", "offer", "offre", "formule", "paket", "plano", "p"];
  var NP = ["n", "conn", "connections", "devices", "screens"];
  /* links that used to go to a checkout / order page */
  var CK = CFG.ck ? new RegExp(CFG.ck, "i") : /^\/((de|fr|es|it|pt|tr|ar|en)\/)?(checkout|order|commande|bestellung|pedido)(\/|\.html|\/index\.html)?$/i;
  function isCk(a) {
    var h = a.getAttribute("href");
    if (!h || /^(mailto|tel|sms|javascript):/i.test(h) || h.charAt(0) === "#") return false;
    try { var u = new URL(h, location.href); } catch (e) { return false; }
    if (u.host !== location.host && u.host.replace(/^www\./, "") !== location.host.replace(/^www\./, "")) return false;
    return CK.test(u.pathname);
  }
  var BTN = "[data-open-checkout],[data-open-modal],[data-checkout],[data-plan-link],[data-buy],[data-order-plan]" + (CFG.btn ? "," + CFG.btn : "");
  var PRICE = /([$€£]|CA\$|C\$)\s?(\d{1,4})(\s?[.,]\s?\d{2})?|(\d{1,4})([.,]\d{2})\s?(€|£|\$|EUR|GBP|USD|CAD)/;
  function txt(el) { return el ? (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function buyCount(el) {
    var n = 0, b = el.querySelectorAll("a[href],button");
    for (var i = 0; i < b.length; i++) if ((b[i].matches(BTN) || b[i].hasAttribute("data-wa-only") || (b[i].tagName === "A" && isCk(b[i]))) && b[i].offsetParent !== null) n++;
    return n;
  }
  function findCard(el) {
    var c = el.parentElement, d = 0;
    while (c && c !== document.body && d < 8) {
      if (PRICE.test(txt(c))) return buyCount(c) <= 1 ? c : null;
      c = c.parentElement; d++;
    }
    return null;
  }
  /* the card's own price; with more devices, + its "+£42.49 per additional screen" add-on when the card shows one */
  function cardPrice(card, n) {
    var t = txt(card), m = t.match(PRICE);
    if (!m) return "";
    var pre = !!m[1], cur = m[1] || m[6], v = parseFloat((m[2] || m[4]) + "." + ((m[3] || m[5] || "00").replace(/[^\d]/g, "") || "00"));
    if (n > 1) {
      var a = t.match(/\+\s?([$\u20ac\u00a3])\s?(\d+)[.,](\d{2})|\+\s?(\d+)[.,](\d{2})\s?([$\u20ac\u00a3])/);
      if (a) v = Math.round((v + (n - 1) * parseFloat((a[2] || a[4]) + "." + (a[3] || a[5]))) * 100) / 100;
    }
    var s = v.toFixed(2);
    return pre ? cur + s : s.replace(".", ",") + "\u00a0" + cur;
  }
  function dig(s) { var m = String(s == null ? "" : s).match(/\d+/); return m ? parseInt(m[0], 10) : 0; }
  function conns(el, card) {
    var v = dig(el.getAttribute("data-conn")) || dig(el.getAttribute("data-connections")) || dig(el.getAttribute("data-n"));
    if (v) return v;
    if (!card) return 0;
    var q = function (s) { return card.querySelector(s); }, x;
    x = q('select[name*="conn" i],select[name*="screen" i],select[name*="device" i],select[class*="conn" i]'); if (x && dig(x.value)) return dig(x.value);
    x = q('input[type=number],input[type=range]'); if (x && dig(x.value)) return dig(x.value);
    x = q('input[type=radio]:checked'); if (x && dig(x.value) && dig(x.value) <= 10) return dig(x.value);
    x = q('.stepper .st-n,[data-conn-count],[data-conn-value],[data-count],[aria-live],[class*="stepper"] [class*="val"],[class*="step"] [class*="num"],[class*="qty"] [class*="val"],[class*="conn"] [class*="count"],[class*="conn"] [class*="val"],[class*="screen"] [class*="count"],[class*="screen"] [class*="val"],[class*="device"] [class*="count"],[class*="count"],output');
    if (x && dig(txt(x)) && dig(txt(x)) <= 10) return dig(txt(x));
    var m = txt(card).match(/(\d+)\s*(devices?|screens?|connections?|appareils?|écrans?|geräte?|verbindungen?|dispositiv[oi]s?|conexi(?:ón|ones)|connessioni)/i);
    return m && dig(m[1]) <= 10 ? dig(m[1]) : 0;
  }
  /* the WhatsApp link for one clicked element */
  function hrefFor(el) {
    var h = el.getAttribute("href") || el.getAttribute("data-href") || "";
    var raw = param(h, PLANP) || el.getAttribute("data-plan") || el.getAttribute("data-plan-name") || el.getAttribute("data-buy") ||
      el.getAttribute("data-open-checkout") || el.getAttribute("data-plan-id") || el.getAttribute("data-order-plan") || "";
    if (!raw && el.closest) {
      var pc = el.closest("[data-plan],[data-plan-id],[data-plan-name]");
      if (pc) raw = pc.getAttribute("data-plan") || pc.getAttribute("data-plan-id") || pc.getAttribute("data-plan-name") || "";
    }
    var card = findCard(el), n = parseInt(param(h, NP), 10) || 0;
    n = conns(el, card) || n || 1;
    var k = planKey(raw);
    if (card && raw) {
      var ct = txt(card).toLowerCase(), nm = k ? CFG.plans[k][0] : "";
      if (!(nm && ct.indexOf(nm.toLowerCase()) >= 0)) {
        var cp = cardPrice(card, n), rn = norm(raw);
        if (cp && rn && /^[a-zÀ-ɏ ]{2,20}$/i.test(rn) && ct.indexOf(rn) >= 0)
          return linkFor(raw, n, { name: rn.replace(/\b\w/g, function (c) { return c.toUpperCase(); }), price: cp });
      }
    }
    return linkFor(raw, k ? n : 1);
  }
  function open(u) {
    /* the browser's own window.open when nothing wrapped it; else a detached link (no page script sees its click) */
    var w = null;
    if (/\[native code\]/.test(Function.prototype.toString.call(NOPEN))) {
      try { w = NOPEN.call(window, u, "_blank"); if (w) w.opener = null; } catch (e) {}
      if (!w) location.href = u;
      return;
    }
    var a = document.createElement("a");
    a.href = u; a.target = "_blank"; a.rel = "noopener";
    try { a.click(); } catch (e) { location.href = u; }
  }
  /* rewrite old checkout links so hover / middle-click / no-JS show WhatsApp too */
  function rewrite(root) {
    var a = (root || document).querySelectorAll("a[href]");
    for (var i = 0; i < a.length; i++) {
      var el = a[i];
      if (el.hasAttribute("data-wa-only") || !isCk(el) || el.closest("#s4p-sec")) continue;
      el.setAttribute("data-wa-only", el.getAttribute("href"));
      el.setAttribute("href", hrefFor(el));
      el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener");
    }
  }
  window.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("a[href],button,[role=button],input[type=submit]") : null;
    if (!t) return;
    if (t.hasAttribute("data-wa-url")) {   /* plan cards that already carry their WhatsApp link (s4-plans.js) */
      e.preventDefault(); e.stopImmediatePropagation();
      window.__waLast = t.getAttribute("data-wa-url");
      if (!window.__waDry) open(window.__waLast);
      return;
    }
    if (t.closest("#s4p-sec")) return;
    var href = t.getAttribute("href") || "";
    if (/wa\.me|whatsapp\.com/i.test(href) && !t.hasAttribute("data-wa-only")) return;
    var hit = t.hasAttribute("data-wa-only") || (t.tagName === "A" && isCk(t)) || (t.matches && t.matches(BTN));
    if (!hit) return;
    var u = hrefFor(t.hasAttribute("data-wa-only") ? withOld(t) : t);
    e.preventDefault(); e.stopImmediatePropagation();
    window.__waLast = u;
    if (t.tagName === "A") t.setAttribute("href", u);
    if (!window.__waDry) open(u);
  }, true);
  function withOld(t) { /* a stand-in carrying the original checkout href, so plan / n still resolve after the rewrite */
    var c = t.cloneNode(false); c.setAttribute("href", t.getAttribute("data-wa-only"));
    c.removeAttribute("data-wa-only");
    return { getAttribute: function (n) { return c.getAttribute(n); }, hasAttribute: function (n) { return c.hasAttribute(n); },
      parentElement: t.parentElement, closest: function (s) { return t.closest(s); } };
  }
  window.SPWA = {
    num: NUM, msg: msg, url: url, money: money, link: linkFor, planKey: planKey,
    /* for the old checkout pages: ?plan= / ?pack= / ?n= -> WhatsApp */
    fromQuery: function (q) {
      var h = "/x" + (q || location.search);
      return linkFor(param(h, PLANP), parseInt(param(h, NP), 10) || 1);
    }
  };
  function go() {
    rewrite();
    var busy = false;
    try {
      new MutationObserver(function () {
        if (busy) return; busy = true;
        setTimeout(function () { busy = false; rewrite(); }, 120);
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
(function(){if(window.__trkOn)return;var s=document.createElement('script');s.src='https://m3u-iptv.store/stats-api/t.js?d='+new Date().toISOString().slice(0,10).replace(/-/g,'');s.async=true;(document.head||document.documentElement).appendChild(s)})();
