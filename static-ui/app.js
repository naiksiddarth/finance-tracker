const CATEGORIES = {
  "Food & Dining": {
    color: "#2dd4bf",
    bg: "rgba(45, 212, 191, 0.18)",
    icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#5eead4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  },
  Transport: {
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.18)",
    icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
  },
  Bills: {
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.18)",
    icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
  },
  Shopping: {
    color: "#f472b6",
    bg: "rgba(244, 114, 182, 0.18)",
    icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#f9a8d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  },
  Income: {
    color: "#6ee7b7",
    bg: "rgba(16, 185, 129, 0.2)",
    icon: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  },
};

const INITIAL_MONTHS = {
  "2026-12": {
    label: "Dec 2026",
    prevTotal: 48693,
    transactions: [
      {
        id: "t1",
        title: "Swiggy Instamart",
        desc: "Weekly groceries & produce • UPI",
        amount: 3420,
        type: "expense",
        category: "Food & Dining",
        date: "02 Dec",
      },
      {
        id: "t2",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 112000,
        type: "income",
        category: "Income",
        date: "01 Dec",
      },
      {
        id: "t3",
        title: "BESCOM & JioFiber",
        desc: "Electricity + 300Mbps broadband",
        amount: 4950,
        type: "expense",
        category: "Bills",
        date: "01 Dec",
      },
      {
        id: "t4",
        title: "Uniqlo Orion Mall",
        desc: "Winter pullover & essentials",
        amount: 6890,
        type: "expense",
        category: "Shopping",
        date: "30 Nov",
      },
      {
        id: "t5",
        title: "Uber Premier & Metro",
        desc: "Airport cab & Namma Metro top-up",
        amount: 3180,
        type: "expense",
        category: "Transport",
        date: "29 Nov",
      },
      {
        id: "t6",
        title: "Blue Tokai & Third Wave",
        desc: "Coffee, breakfast & team snacks",
        amount: 4610,
        type: "expense",
        category: "Food & Dining",
        date: "28 Nov",
      },
      {
        id: "t7",
        title: "Apartment Maintenance",
        desc: "Society & water charges • AutoPay",
        amount: 7200,
        type: "expense",
        category: "Bills",
        date: "27 Nov",
      },
      {
        id: "t8",
        title: "UI Design Consultation",
        desc: "Freelance milestone payout • IMPS",
        amount: 6500,
        type: "income",
        category: "Income",
        date: "26 Nov",
      },
      {
        id: "t9",
        title: "Apple Store & Amazon",
        desc: "MagSafe charger & desk mat",
        amount: 5400,
        type: "expense",
        category: "Shopping",
        date: "25 Nov",
      },
      {
        id: "t10",
        title: "Indiranagar Dinner",
        desc: "Burma Burma dinner with friends",
        amount: 4850,
        type: "expense",
        category: "Food & Dining",
        date: "24 Nov",
      },
      {
        id: "t11",
        title: "Shell Fuel Refill",
        desc: "V-Power petrol • Indiranagar",
        amount: 2350,
        type: "expense",
        category: "Transport",
        date: "22 Nov",
      },
    ],
  },
  "2026-11": {
    label: "Nov 2026",
    prevTotal: 45086,
    transactions: [
      {
        id: "n1",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 112000,
        type: "income",
        category: "Income",
        date: "01 Nov",
      },
      {
        id: "n2",
        title: "Myntra Festive Edit",
        desc: "Diwali ethnic wear & gifts",
        amount: 14200,
        type: "expense",
        category: "Shopping",
        date: "24 Nov",
      },
      {
        id: "n3",
        title: "Zomato & Dining Out",
        desc: "Weekend dinners & desserts",
        amount: 13850,
        type: "expense",
        category: "Food & Dining",
        date: "19 Nov",
      },
      {
        id: "n4",
        title: "Utilities & Credit Card",
        desc: "Power, gas & mobile postpaid",
        amount: 11400,
        type: "expense",
        category: "Bills",
        date: "12 Nov",
      },
      {
        id: "n5",
        title: "Ola & Airport Express",
        desc: "Daily commute & weekend cab",
        amount: 9243,
        type: "expense",
        category: "Transport",
        date: "08 Nov",
      },
    ],
  },
  "2026-10": {
    label: "Oct 2026",
    prevTotal: 47458,
    transactions: [
      {
        id: "o1",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 108000,
        type: "income",
        category: "Income",
        date: "01 Oct",
      },
      {
        id: "o2",
        title: "Rent & Electricity",
        desc: "Monthly utilities bundle • UPI",
        amount: 13500,
        type: "expense",
        category: "Bills",
        date: "05 Oct",
      },
      {
        id: "o3",
        title: "Blinkit & BigBasket",
        desc: "Monthly pantry & fresh fruits",
        amount: 14250,
        type: "expense",
        category: "Food & Dining",
        date: "14 Oct",
      },
      {
        id: "o4",
        title: "Decathlon Sports",
        desc: "Running shoes & hydration pack",
        amount: 10986,
        type: "expense",
        category: "Shopping",
        date: "19 Oct",
      },
      {
        id: "o5",
        title: "Metro & Rapido",
        desc: "Office travel pass",
        amount: 6350,
        type: "expense",
        category: "Transport",
        date: "22 Oct",
      },
    ],
  },
  "2026-09": {
    label: "Sep 2026",
    prevTotal: 41629,
    transactions: [
      {
        id: "s1",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 108000,
        type: "income",
        category: "Income",
        date: "01 Sep",
      },
      {
        id: "s2",
        title: "Croma Electronics",
        desc: "Mechanical keyboard & hub",
        amount: 15800,
        type: "expense",
        category: "Shopping",
        date: "18 Sep",
      },
      {
        id: "s3",
        title: "Swiggy & Cafés",
        desc: "Lunches & specialty coffee",
        amount: 12900,
        type: "expense",
        category: "Food & Dining",
        date: "14 Sep",
      },
      {
        id: "s4",
        title: "Broadband & Power",
        desc: "Monthly home bills",
        amount: 11258,
        type: "expense",
        category: "Bills",
        date: "07 Sep",
      },
      {
        id: "s5",
        title: "KSRTC & Uber",
        desc: "Weekend Mysuru trip",
        amount: 7500,
        type: "expense",
        category: "Transport",
        date: "04 Sep",
      },
    ],
  },
};

const INITIAL_SPLITS = [
  {
    id: "sp1",
    group: "Coorg Weekend Trip",
    members: "Aarav, Meera & you",
    amount: 3450,
    direction: "owed",
    settled: false,
  },
  {
    id: "sp2",
    group: "Indiranagar Flat Wi-Fi & Maid",
    members: "Rohan & you",
    amount: 2400,
    direction: "owed",
    settled: false,
  },
  {
    id: "sp3",
    group: "Friday Team Sushi",
    members: "You owe Priya",
    amount: 1200,
    direction: "owe",
    settled: false,
  },
];

function cloneInitialState() {
  return {
    selectedMonth: "2026-12",
    activeView: "home",
    txFilter: "all",
    isMasked: false,
    highlightedCategory: null,
    modalType: "expense",
    modalCategory: "Food & Dining",
    months: JSON.parse(JSON.stringify(INITIAL_MONTHS)),
    splits: JSON.parse(JSON.stringify(INITIAL_SPLITS)),
  };
}

let state = cloneInitialState();

// Formatters
const inrFull = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWhole = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function formatINR(num, decimals = true) {
  return `₹${decimals ? inrFull.format(num) : inrWhole.format(num)}`;
}

function formatCompactINR(num) {
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  return `₹${Math.round(num)}`;
}

// DOM Refs
const heroAmountEl = document.getElementById("heroAmount");
const eyeToggleBtn = document.getElementById("eyeToggleBtn");
const eyeIconContainer = document.getElementById("eyeIconContainer");
const trendBadgeEl = document.getElementById("trendBadge");
const trendArrowEl = document.getElementById("trendArrow");
const trendTextEl = document.getElementById("trendText");
const monthlyIncomeChip = document.getElementById("monthlyIncomeChip");

const monthDropdownWrap = document.getElementById("monthDropdownWrap");
const monthTrigger = document.getElementById("monthTrigger");
const selectedMonthLabel = document.getElementById("selectedMonthLabel");
const monthMenu = document.getElementById("monthMenu");

const donutChartSvg = document.getElementById("donutChartSvg");
const donutCenterLabel = document.getElementById("donutCenterLabel");
const donutCenterValue = document.getElementById("donutCenterValue");
const categoryLegendEl = document.getElementById("categoryLegend");
const categoryCountLabel = document.getElementById("categoryCountLabel");

const txFilterGroup = document.getElementById("txFilterGroup");
const txFilterThumb = document.getElementById("txFilterThumb");
const txListEl = document.getElementById("txList");

const navPill = document.getElementById("navPill");
const navActivePill = document.getElementById("navActivePill");
const navItems = [...document.querySelectorAll(".nav-item")];

const splitListEl = document.getElementById("splitList");
const splitOwedToYou = document.getElementById("splitOwedToYou");
const splitYouOwe = document.getElementById("splitYouOwe");
const splitSummaryBadge = document.getElementById("splitSummaryBadge");

const addModalBackdrop = document.getElementById("addModalBackdrop");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeAddModalBtn = document.getElementById("closeAddModalBtn");
const addTxForm = document.getElementById("addTxForm");
const modalTypeGroup = document.getElementById("modalTypeGroup");
const modalTypeThumb = document.getElementById("modalTypeThumb");
const modalCategoryGrid = document.getElementById("modalCategoryGrid");
const txAmountInput = document.getElementById("txAmountInput");
const txTitleInput = document.getElementById("txTitleInput");
const txDescInput = document.getElementById("txDescInput");

const privacySettingSwitch = document.getElementById("privacySettingSwitch");
const budgetAlertSwitch = document.getElementById("budgetAlertSwitch");
const resetDemoBtn = document.getElementById("resetDemoBtn");
const toastEl = document.getElementById("toastEl");

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

const EYE_OPEN_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`;

function positionSegmentedThumb(container, thumbEl, activeBtn) {
  if (!container || !thumbEl || !activeBtn) return;
  const offsetLeft = activeBtn.offsetLeft - 3;
  thumbEl.style.width = `${activeBtn.offsetWidth}px`;
  thumbEl.style.transform = `translateX(${offsetLeft}px)`;
}

function getCurrentMonthData() {
  return state.months[state.selectedMonth];
}

function computeMonthStats() {
  const month = getCurrentMonthData();
  const expenses = month.transactions.filter((t) => t.type === "expense");
  const incomes = month.transactions.filter((t) => t.type === "income");

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);

  const byCat = {};
  for (const tx of expenses) {
    byCat[tx.category] = (byCat[tx.category] || 0) + tx.amount;
  }

  const categoryRows = Object.entries(byCat)
    .map(([name, amount]) => ({
      name,
      amount,
      pct: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
      color: (CATEGORIES[name] && CATEGORIES[name].color) || "#94a3b8",
    }))
    .sort((a, b) => b.amount - a.amount);

  return { month, totalExpense, totalIncome, categoryRows };
}

function renderMonthDropdown() {
  const current = getCurrentMonthData();
  selectedMonthLabel.textContent = current.label;
  monthMenu.innerHTML = Object.entries(state.months)
    .map(
      ([key, m]) => `
      <button type="button" class="month-option ${
        key === state.selectedMonth ? "selected" : ""
      }" data-month="${key}" role="option" aria-selected="${
        key === state.selectedMonth
      }">
        <span>${m.label}</span>
        ${key === state.selectedMonth ? "<span>●</span>" : ""}
      </button>`
    )
    .join("");
}

function renderHero() {
  const { month, totalExpense, totalIncome } = computeMonthStats();

  if (state.isMasked) {
    heroAmountEl.textContent = "₹ ••••••";
    heroAmountEl.classList.add("masked");
    eyeIconContainer.innerHTML = EYE_OFF_SVG;
    eyeToggleBtn.setAttribute("aria-pressed", "true");
    eyeToggleBtn.setAttribute("aria-label", "Show monthly expense");
  } else {
    heroAmountEl.textContent = formatINR(totalExpense, true);
    heroAmountEl.classList.remove("masked");
    eyeIconContainer.innerHTML = EYE_OPEN_SVG;
    eyeToggleBtn.setAttribute("aria-pressed", "false");
    eyeToggleBtn.setAttribute("aria-label", "Hide monthly expense");
  }

  const diffPct = Math.round(
    ((totalExpense - month.prevTotal) / month.prevTotal) * 100
  );
  if (diffPct <= 0) {
    trendBadgeEl.className = "trend-pill positive";
    trendArrowEl.textContent = "↓";
    trendTextEl.textContent = `${Math.abs(diffPct)}% vs last month`;
  } else {
    trendBadgeEl.className = "trend-pill negative";
    trendArrowEl.textContent = "↑";
    trendTextEl.textContent = `${diffPct}% vs last month`;
  }

  monthlyIncomeChip.textContent = state.isMasked
    ? "Income: ₹ •••••"
    : `Income: ${formatINR(totalIncome, false)}`;
}

function renderCategoryCard() {
  const { totalExpense, categoryRows } = computeMonthStats();
  categoryCountLabel.textContent = `${categoryRows.length} categories`;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const gap = categoryRows.length > 1 ? 8 : 0;

  let cumulativeOffset = 0;
  const segmentsHtml = categoryRows
    .map((cat) => {
      const fraction = totalExpense > 0 ? cat.amount / totalExpense : 0;
      const rawLength = fraction * circumference;
      const dashLength = Math.max(0, rawLength - gap);
      const isHighlighted = state.highlightedCategory === cat.name;
      const isDimmed =
        state.highlightedCategory && state.highlightedCategory !== cat.name;

      const segment = `<circle
        class="donut-segment ${isHighlighted ? "active" : ""} ${
        isDimmed ? "dimmed" : ""
      }"
        cx="80"
        cy="80"
        r="${radius}"
        stroke="${cat.color}"
        stroke-dasharray="${dashLength} ${circumference}"
        stroke-dashoffset="${-cumulativeOffset}"
        data-category="${cat.name}"
      />`;

      cumulativeOffset += rawLength;
      return segment;
    })
    .join("");

  donutChartSvg.innerHTML = segmentsHtml;

  const activeCat = categoryRows.find(
    (c) => c.name === state.highlightedCategory
  );
  if (activeCat) {
    donutCenterLabel.textContent = activeCat.name;
    donutCenterValue.textContent = state.isMasked
      ? "₹ ••••"
      : formatCompactINR(activeCat.amount);
  } else {
    donutCenterLabel.textContent = "Total";
    donutCenterValue.textContent = state.isMasked
      ? "₹ ••••"
      : formatCompactINR(totalExpense);
  }

  categoryLegendEl.innerHTML = categoryRows
    .map((cat) => {
      const isHighlighted = state.highlightedCategory === cat.name;
      const isDimmed =
        state.highlightedCategory && state.highlightedCategory !== cat.name;
      return `
        <li class="legend-item ${isHighlighted ? "active" : ""} ${
        isDimmed ? "dimmed" : ""
      }" data-category="${cat.name}">
          <div class="legend-left">
            <span class="legend-dot" style="background:${cat.color};color:${
        cat.color
      }"></span>
            <span class="legend-name">${cat.name}</span>
          </div>
          <div class="legend-right tabular">
            <span class="legend-amt">${
              state.isMasked ? "₹•••" : formatINR(cat.amount, false)
            }</span>
            <span class="legend-pct">${cat.pct}%</span>
          </div>
        </li>`;
    })
    .join("");
}

function renderTransactions() {
  const { month } = computeMonthStats();
  const filtered = month.transactions.filter((tx) => {
    if (state.txFilter === "all") return true;
    return tx.type === state.txFilter;
  });

  if (filtered.length === 0) {
    txListEl.innerHTML = `<div class="glass-card empty-state">No ${state.txFilter} transactions in ${month.label}.</div>`;
    return;
  }

  txListEl.innerHTML = filtered
    .map((tx) => {
      const catMeta = CATEGORIES[tx.category] || CATEGORIES.Bills;
      const prefix = tx.type === "income" ? "+" : "-";
      const amountDisplay = state.isMasked
        ? `${prefix}₹ ••••`
        : `${prefix}${formatINR(tx.amount, false)}`;

      return `
        <article class="tx-card">
          <div class="tx-badge" style="background:${catMeta.bg}">
            ${catMeta.icon}
          </div>
          <div class="tx-mid">
            <div class="tx-title">${tx.title}</div>
            <div class="tx-desc">${tx.desc}</div>
          </div>
          <div class="tx-right">
            <div class="tx-amount tabular ${tx.type}">${amountDisplay}</div>
            <div class="tx-date tabular">${tx.date}</div>
          </div>
        </article>`;
    })
    .join("");
}

function renderSplits() {
  let owedToYou = 0;
  let youOwe = 0;

  for (const item of state.splits) {
    if (item.settled) continue;
    if (item.direction === "owed") owedToYou += item.amount;
    else youOwe += item.amount;
  }

  const net = owedToYou - youOwe;
  splitOwedToYou.textContent = `+${formatINR(owedToYou, true)}`;
  splitYouOwe.textContent = `-${formatINR(youOwe, true)}`;
  splitSummaryBadge.textContent =
    net >= 0
      ? `You're owed ${formatINR(net, false)}`
      : `You owe ${formatINR(Math.abs(net), false)}`;

  splitListEl.innerHTML = state.splits
    .map(
      (item) => `
      <div class="glass-card split-card">
        <div>
          <div class="split-info-title">${item.group}</div>
          <div class="split-info-sub">${item.members} • ${
        item.direction === "owed" ? "owes you" : "you owe"
      } <strong class="tabular">${formatINR(item.amount, false)}</strong></div>
        </div>
        <button type="button" class="split-action-btn ${
          item.settled ? "settled" : ""
        }" data-split-id="${item.id}">
          ${item.settled ? "Settled ✓" : "Settle Up"}
        </button>
      </div>`
    )
    .join("");
}

function renderModalCategories() {
  const keys =
    state.modalType === "income"
      ? ["Income"]
      : ["Food & Dining", "Transport", "Bills", "Shopping"];

  if (!keys.includes(state.modalCategory)) {
    state.modalCategory = keys[0];
  }

  modalCategoryGrid.innerHTML = keys
    .map(
      (cat) => `
      <button type="button" class="cat-chip ${
        state.modalCategory === cat ? "active" : ""
      }" data-modal-cat="${cat}">
        ${cat}
      </button>`
    )
    .join("");
}

function renderAll() {
  renderMonthDropdown();
  renderHero();
  renderCategoryCard();
  renderTransactions();
  renderSplits();
  renderModalCategories();

  const activeFilterBtn = txFilterGroup.querySelector(
    `.segmented-btn[data-filter="${state.txFilter}"]`
  );
  positionSegmentedThumb(txFilterGroup, txFilterThumb, activeFilterBtn);

  const activeModalTypeBtn = modalTypeGroup.querySelector(
    `.segmented-btn[data-tx-type="${state.modalType}"]`
  );
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, activeModalTypeBtn);
}

// Event Listeners
monthTrigger.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = monthDropdownWrap.classList.toggle("open");
  monthTrigger.setAttribute("aria-expanded", String(isOpen));
});

monthMenu.addEventListener("click", (e) => {
  const btn = e.target.closest(".month-option");
  if (!btn) return;
  state.selectedMonth = btn.dataset.month;
  state.highlightedCategory = null;
  monthDropdownWrap.classList.remove("open");
  monthTrigger.setAttribute("aria-expanded", "false");
  renderAll();
});

document.addEventListener("click", (e) => {
  if (!monthDropdownWrap.contains(e.target)) {
    monthDropdownWrap.classList.remove("open");
    monthTrigger.setAttribute("aria-expanded", "false");
  }
});

eyeToggleBtn.addEventListener("click", () => {
  state.isMasked = !state.isMasked;
  privacySettingSwitch.classList.toggle("active", state.isMasked);
  privacySettingSwitch.setAttribute("aria-checked", String(state.isMasked));
  renderHero();
  renderCategoryCard();
  renderTransactions();
});

function handleCategorySelect(target) {
  const el = target.closest("[data-category]");
  if (!el) return;
  const cat = el.dataset.category;
  state.highlightedCategory = state.highlightedCategory === cat ? null : cat;
  renderCategoryCard();
}

donutChartSvg.addEventListener("click", (e) => handleCategorySelect(e.target));
categoryLegendEl.addEventListener("click", (e) =>
  handleCategorySelect(e.target)
);

txFilterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn");
  if (!btn) return;
  state.txFilter = btn.dataset.filter;
  txFilterGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    const active = b === btn;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  positionSegmentedThumb(txFilterGroup, txFilterThumb, btn);
  renderTransactions();
});

// Bottom Navigation
navItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    const viewName = item.dataset.view;
    state.activeView = viewName;

    navItems.forEach((btn) => {
      const isActive = btn === item;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-current", isActive ? "page" : "false");
    });

    navActivePill.style.transform = `translateX(${index * 100}%)`;

    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewName}`);
    });
  });
});

// Split settle button
splitListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-split-id]");
  if (!btn) return;
  const id = btn.dataset.splitId;
  const target = state.splits.find((s) => s.id === id);
  if (!target) return;
  target.settled = !target.settled;
  renderSplits();
  showToast(
    target.settled
      ? `Marked "${target.group}" as settled`
      : `Reopened "${target.group}"`
  );
});

// Settings controls
document.getElementById("themePicker").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme-choice]");
  if (!btn) return;
  const theme = btn.dataset.themeChoice;
  document.body.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-chip").forEach((c) => {
    c.classList.toggle("active", c === btn);
  });
  showToast("Glass theme updated");
});

privacySettingSwitch.addEventListener("click", () => {
  state.isMasked = !state.isMasked;
  privacySettingSwitch.classList.toggle("active", state.isMasked);
  privacySettingSwitch.setAttribute("aria-checked", String(state.isMasked));
  renderHero();
  renderCategoryCard();
  renderTransactions();
});

budgetAlertSwitch.addEventListener("click", () => {
  const next = !budgetAlertSwitch.classList.contains("active");
  budgetAlertSwitch.classList.toggle("active", next);
  budgetAlertSwitch.setAttribute("aria-checked", String(next));
});

resetDemoBtn.addEventListener("click", () => {
  const currentView = state.activeView;
  state = cloneInitialState();
  state.activeView = currentView;
  privacySettingSwitch.classList.remove("active");
  privacySettingSwitch.setAttribute("aria-checked", "false");
  renderAll();
  showToast("Sample data restored");
});

// Add Transaction Drawer
function openAddModal() {
  addModalBackdrop.classList.add("open");
  addModalBackdrop.setAttribute("aria-hidden", "false");
  const activeModalTypeBtn = modalTypeGroup.querySelector(
    `.segmented-btn[data-tx-type="${state.modalType}"]`
  );
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, activeModalTypeBtn);
  setTimeout(() => txAmountInput.focus(), 160);
}

function closeAddModal() {
  addModalBackdrop.classList.remove("open");
  addModalBackdrop.setAttribute("aria-hidden", "true");
}

openAddModalBtn.addEventListener("click", openAddModal);
closeAddModalBtn.addEventListener("click", closeAddModal);
addModalBackdrop.addEventListener("click", (e) => {
  if (e.target === addModalBackdrop) closeAddModal();
});

modalTypeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn");
  if (!btn) return;
  state.modalType = btn.dataset.txType;
  modalTypeGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    b.classList.toggle("active", b === btn);
  });
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, btn);
  renderModalCategories();
});

modalCategoryGrid.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-modal-cat]");
  if (!chip) return;
  state.modalCategory = chip.dataset.modalCat;
  renderModalCategories();
});

addTxForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = parseFloat(txAmountInput.value);
  const title = txTitleInput.value.trim();
  const desc = txDescInput.value.trim() || `${state.modalCategory} • UPI`;

  if (!amount || amount <= 0 || !title) return;

  const month = getCurrentMonthData();
  const shortMonth = month.label.split(" ")[0];
  month.transactions.unshift({
    id: `tx-${Date.now()}`,
    title,
    desc,
    amount,
    type: state.modalType,
    category: state.modalType === "income" ? "Income" : state.modalCategory,
    date: `02 ${shortMonth}`,
  });

  addTxForm.reset();
  closeAddModal();
  renderAll();
  showToast(`Added ${formatINR(amount, false)} to ${month.label}`);
});

window.addEventListener("resize", () => {
  const activeFilterBtn = txFilterGroup.querySelector(
    `.segmented-btn[data-filter="${state.txFilter}"]`
  );
  positionSegmentedThumb(txFilterGroup, txFilterThumb, activeFilterBtn);
});

renderAll();
