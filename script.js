/* ============================================================
   DAYBREAK PROPOSAL SYSTEM · behaviour + data layer
   Build: Designer Weddings — Digital Showroom & Client System
   Ref:   DB-DWD-001 · V1

   RULE: no price, date or scope limit is typed into index.html
   as the source of truth. Everything below is bound into the page
   at runtime; the HTML text is only a fallback.
   ============================================================ */
{
/* ---------- 1. PROPOSAL DATA ---------- */
const proposalData = {
  clientName:   "Designer Weddings",
  contactName:  "Ahmed",
  docRef:       "DB-DWD-001 · V1",
  proposalDate: "11 December 2026",
  proposalValidityDays: 14,
  validUntil:   "25 December 2026",
  startDate:    "11 December 2026",
  launchWindow: "29–31 December 2026",
  offerDate:    "11 December 2026",   // pay the deposit on this day for the reduced price
  companyName:  "Daybreak",
  email:        "contact@daybreaktechinnovations.com",
  website:      "daybreaktech.agency",
  location:     "Cape Town, South Africa",
};

/* ---------- 2. THE BUILD — once-off ---------- */
/* Sales proposal: items are listed without individual prices; only the
   total is shown. */
const total      = 30000;   // standard price
const todayPrice = 25000;   // price if the deposit is paid on proposalData.offerDate
const build = [
  "Premium custom website",
  "Dry Hire catalogue & quotation system",
  "Event portfolio system",
  "Event enquiry & auto-reply",
  "CRM set-up & automation",
  "SEO, hosting, security & training",
];

/* ---------- 3. PAYMENT STRUCTURE ---------- */
/* [when, share of total] — shares must add to 1. */
const payments = [
  ["On acceptance", 0.5],
  ["On launch",     0.5],
];

/* ---------- 4. MANAGED SERVICES ---------- */
const retainer = 3500;   // per month, from launch
const monthly = [
  "Website maintenance & support",
  "CRM maintenance & monitoring",
  "Automation management",
  "Security & performance monitoring",
  "Minor content & catalogue updates",
  "Monthly analytics report",
  "Ongoing technical assistance",
];

/* ---------- 5. SCOPE LIMITS ---------- */
const scope = { products: 75, portfolios: 10, revisions: 2 };

/* ---------- 7. DERIVATION ---------- */
const money = n => "R" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const pay      = payments.map(([when, share]) => ({ when, share, fee: total * share }));
const payToday = payments.map(([when, share]) => ({ when, share, fee: todayPrice * share }));

/* ---------- 8. FILLS ---------- */
const fills = {
  "client-name":      proposalData.clientName,
  "contact-name":     proposalData.contactName,
  "doc-ref":          proposalData.docRef,
  "proposal-date":    proposalData.proposalDate,
  "validity-days":    String(proposalData.proposalValidityDays),
  "valid-until":      proposalData.validUntil,
  "start-date":       proposalData.startDate,
  "launch-window":    proposalData.launchWindow,
  "offer-date":       proposalData.offerDate,
  "company-name":     proposalData.companyName,
  "company-email":    proposalData.email,
  "company-site":     proposalData.website,
  "company-location": proposalData.location,

  "total":            money(total),
  "pay-1":            money(pay[0].fee),
  "pay-2":            money(pay[1].fee),
  "today-price":      money(todayPrice),
  "today-pay-1":      money(payToday[0].fee),
  "today-pay-2":      money(payToday[1].fee),
  "today-saving":     money(total - todayPrice),
  "retainer":         money(retainer),
  "scope-products":   String(scope.products),
  "scope-portfolios": String(scope.portfolios),
  "scope-revisions":  String(scope.revisions),
};

/* ---------- 9. RENDER ---------- */
function fillText(){
  document.querySelectorAll("[data-fill]").forEach(el => {
    const key = el.getAttribute("data-fill");
    if (key in fills) el.textContent = fills[key];
  });
}

function costRow(name, fee, cls, desc){
  return '<div class="cost-row ' + (cls || '') + '">' +
    '<div class="cr-body"><div class="cr-name">' + name + '</div>' +
    (desc ? '<div class="cr-desc">' + desc + '</div>' : '') + '</div>' +
    (fee ? '<div class="cr-figs"><span class="cr-fee">' + fee + '</span></div>' : '') +
    '</div>';
}

/* Investment lists: build items + total, monthly items + total, payment rows. */
const ledgers = {
  build:    () => build.map(n => costRow(n)).join("") + costRow("Total", money(total), "total"),
  monthly:  () => monthly.map(n => costRow(n)).join("") + costRow("Total per month", money(retainer), "total"),
  payments: () => pay.map(p => costRow(Math.round(p.share * 100) + "% · " + p.when, money(p.fee))).join("") +
                  costRow("Total", money(total), "total") +
                  costRow("Or pay the deposit today", money(todayPrice), "total",
                          payToday.map(p => money(p.fee) + " " + p.when.toLowerCase()).join(" and ") +
                          ", if the deposit is paid on " + proposalData.offerDate +
                          ". Saves " + money(total - todayPrice) + "."),
};

function renderLedgers(){
  document.querySelectorAll("[data-ledger]").forEach(host => {
    const make = ledgers[host.getAttribute("data-ledger")];
    if (make) host.innerHTML = make();
  });
}

/* ---------- 10. NAVIGATION & BEHAVIOUR ---------- */
const pages = Array.from(document.querySelectorAll(".proposal-page"));

function buildChrome(){
  const count_ = pages.length;
  const pad = n => String(n).padStart(2, "0");

  pages.forEach((p, i) => {
    p.id = "page-" + (i + 1);
    const num = p.querySelector(".page-num");
    if (num) num.textContent = pad(i + 1) + " / " + pad(count_);
    const tag = p.querySelector(".page-tag");
  });

  const nav = document.querySelector(".sidenav");
  if (nav){
    nav.innerHTML = pages.map((p, i) =>
      '<button class="sn-item" data-go="' + i + '">' +
        '<span class="sn-tick"></span>' +
        '<span class="sn-num">' + (p.dataset.num || "") + '</span>' +
        '<span class="sn-label">' + (p.dataset.title || "") + '</span>' +
      '</button>'
    ).join("");
    nav.addEventListener("click", e => {
      const b = e.target.closest("[data-go]");
      if (b) pages[+b.dataset.go].scrollIntoView({ behavior: "smooth" });
    });
  }

  const title = document.querySelector(".tb-title");
  const count = document.querySelector(".tb-count");
  const bar   = document.querySelector(".progress");
  let active  = 0;

  function setActive(i){
    active = i;
    if (title) title.textContent = pages[i].dataset.title || "";
    if (count) count.textContent = pad(i + 1) + " / " + pad(count_);
    document.querySelectorAll(".sn-item").forEach((el, j) =>
      el.classList.toggle("is-active", j === i));
  }
  setActive(0);

  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) setActive(pages.indexOf(en.target));
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  pages.forEach(p => spy.observe(p));

  function go(delta){
    const next = Math.min(count_ - 1, Math.max(0, active + delta));
    pages[next].scrollIntoView({ behavior: "smooth" });
  }
  const prev  = document.querySelector("[data-prev]");
  const next  = document.querySelector("[data-next]");
  const print = document.querySelector("[data-print]");
  if (prev) prev.addEventListener("click", () => go(-1));
  if (next) next.addEventListener("click", () => go(1));

  /* Printing is blocked inside embedded viewers; only offer it top-level. */
  let framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (print){
    if (framed) print.hidden = true;
    else print.addEventListener("click", () => window.print());
  }

  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (["ArrowDown","ArrowRight","PageDown"].includes(e.key)) { e.preventDefault(); go(1); }
    else if (["ArrowUp","ArrowLeft","PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    else if (e.key === "Home") { e.preventDefault(); pages[0].scrollIntoView({behavior:"smooth"}); }
    else if (e.key === "End")  { e.preventDefault(); pages[count_ - 1].scrollIntoView({behavior:"smooth"}); }
  });

  if (bar){
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
}

function buildReveal(){
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-reveal");
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const kids = en.target.querySelectorAll(".page-inner > *, .split-dark > *, .split-light > *");
      kids.forEach((k, i) => { k.style.transitionDelay = Math.min(i * 55, 440) + "ms"; });
      en.target.classList.add("is-revealed");
      en.target.querySelectorAll(".split-dark, .split-light")
               .forEach(s => s.classList.add("is-revealed"));
      revealer.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  pages.forEach(p => revealer.observe(p));
  window.addEventListener("beforeprint", () =>
    pages.forEach(p => p.classList.add("is-revealed")));
}

/* ---------- 11. GO ---------- */
fillText();
renderLedgers();
buildChrome();
buildReveal();
}
