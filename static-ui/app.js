const STORAGE_KEY = "liquidy_static_ui_v2"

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
}

const ACCOUNT_TYPES = {
  bank: {
    label: "Bank",
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.18)",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 9 5H3l9-5Z"/></svg>`,
  },
  wallet: {
    label: "Wallet",
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.18)",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  },
  cash: {
    label: "Cash",
    color: "#6ee7b7",
    bg: "rgba(16, 185, 129, 0.18)",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`,
  },
  credit_card: {
    label: "Credit Card",
    color: "#f472b6",
    bg: "rgba(244, 114, 182, 0.18)",
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f9a8d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></svg>`,
  },
}

const INITIAL_ACCOUNTS = [
  {
    id: "acc-bank",
    name: "HDFC Savings",
    type: "bank",
    initialBalance: 45000,
    note: "HDFC Bank •••• 4821",
    isArchived: false,
  },
  {
    id: "acc-wallet",
    name: "GPay UPI Wallet",
    type: "wallet",
    initialBalance: 32500,
    note: "UPI Lite & Wallet",
    isArchived: false,
  },
  {
    id: "acc-cash",
    name: "Cash in Wallet",
    type: "cash",
    initialBalance: 14500,
    note: "Physical Cash",
    isArchived: false,
  },
  {
    id: "acc-card",
    name: "HDFC Regalia",
    type: "credit_card",
    initialBalance: -6800,
    note: "Visa Signature •••• 9014",
    creditLimit: 150000,
    dueDay: 5,
    isArchived: false,
  },
]

const INITIAL_MONTHS = {
  "2026-12": {
    label: "Dec 2026",
    prevTotal: 48693,
    transactions: [
      {
        id: "t1",
        accountId: "acc-wallet",
        title: "Swiggy Instamart",
        desc: "Weekly groceries & produce • UPI",
        amount: 3420,
        type: "expense",
        category: "Food & Dining",
        date: "02 Dec",
      },
      {
        id: "t2",
        accountId: "acc-bank",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 112000,
        type: "income",
        category: "Income",
        date: "01 Dec",
      },
      {
        id: "t3",
        accountId: "acc-bank",
        title: "BESCOM & JioFiber",
        desc: "Electricity + 300Mbps broadband",
        amount: 4950,
        type: "expense",
        category: "Bills",
        date: "01 Dec",
      },
      {
        id: "t4",
        accountId: "acc-card",
        title: "Uniqlo Orion Mall",
        desc: "Winter pullover & essentials",
        amount: 6890,
        type: "expense",
        category: "Shopping",
        date: "30 Nov",
      },
      {
        id: "t5",
        accountId: "acc-wallet",
        title: "Uber Premier & Metro",
        desc: "Airport cab & Namma Metro top-up",
        amount: 3180,
        type: "expense",
        category: "Transport",
        date: "29 Nov",
      },
      {
        id: "t6",
        accountId: "acc-wallet",
        title: "Blue Tokai & Third Wave",
        desc: "Coffee, breakfast & team snacks",
        amount: 4610,
        type: "expense",
        category: "Food & Dining",
        date: "28 Nov",
      },
      {
        id: "t7",
        accountId: "acc-bank",
        title: "Apartment Maintenance",
        desc: "Society & water charges • AutoPay",
        amount: 7200,
        type: "expense",
        category: "Bills",
        date: "27 Nov",
      },
      {
        id: "t8",
        accountId: "acc-bank",
        title: "UI Design Consultation",
        desc: "Freelance milestone payout • IMPS",
        amount: 6500,
        type: "income",
        category: "Income",
        date: "26 Nov",
      },
      {
        id: "t9",
        accountId: "acc-card",
        title: "Apple Store & Amazon",
        desc: "MagSafe charger & desk mat",
        amount: 5400,
        type: "expense",
        category: "Shopping",
        date: "25 Nov",
      },
      {
        id: "t10",
        accountId: "acc-cash",
        title: "Indiranagar Dinner",
        desc: "Burma Burma dinner with friends",
        amount: 4850,
        type: "expense",
        category: "Food & Dining",
        date: "24 Nov",
      },
      {
        id: "t11",
        accountId: "acc-cash",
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
        accountId: "acc-bank",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 112000,
        type: "income",
        category: "Income",
        date: "01 Nov",
      },
      {
        id: "n2",
        accountId: "acc-card",
        title: "Myntra Festive Edit",
        desc: "Diwali ethnic wear & gifts",
        amount: 14200,
        type: "expense",
        category: "Shopping",
        date: "24 Nov",
      },
      {
        id: "n3",
        accountId: "acc-wallet",
        title: "Zomato & Dining Out",
        desc: "Weekend dinners & desserts",
        amount: 13850,
        type: "expense",
        category: "Food & Dining",
        date: "19 Nov",
      },
      {
        id: "n4",
        accountId: "acc-bank",
        title: "Utilities & Credit Card",
        desc: "Power, gas & mobile postpaid",
        amount: 11400,
        type: "expense",
        category: "Bills",
        date: "12 Nov",
      },
      {
        id: "n5",
        accountId: "acc-cash",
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
        accountId: "acc-bank",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 108000,
        type: "income",
        category: "Income",
        date: "01 Oct",
      },
      {
        id: "o2",
        accountId: "acc-bank",
        title: "Rent & Electricity",
        desc: "Monthly utilities bundle • UPI",
        amount: 13500,
        type: "expense",
        category: "Bills",
        date: "05 Oct",
      },
      {
        id: "o3",
        accountId: "acc-wallet",
        title: "Blinkit & BigBasket",
        desc: "Monthly pantry & fresh fruits",
        amount: 14250,
        type: "expense",
        category: "Food & Dining",
        date: "14 Oct",
      },
      {
        id: "o4",
        accountId: "acc-card",
        title: "Decathlon Sports",
        desc: "Running shoes & hydration pack",
        amount: 10986,
        type: "expense",
        category: "Shopping",
        date: "19 Oct",
      },
      {
        id: "o5",
        accountId: "acc-cash",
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
        accountId: "acc-bank",
        title: "Salary Credit",
        desc: "TechCorp India Pvt Ltd • NEFT",
        amount: 108000,
        type: "income",
        category: "Income",
        date: "01 Sep",
      },
      {
        id: "s2",
        accountId: "acc-card",
        title: "Croma Electronics",
        desc: "Mechanical keyboard & hub",
        amount: 15800,
        type: "expense",
        category: "Shopping",
        date: "18 Sep",
      },
      {
        id: "s3",
        accountId: "acc-wallet",
        title: "Swiggy & Cafés",
        desc: "Lunches & specialty coffee",
        amount: 12900,
        type: "expense",
        category: "Food & Dining",
        date: "14 Sep",
      },
      {
        id: "s4",
        accountId: "acc-bank",
        title: "Broadband & Power",
        desc: "Monthly home bills",
        amount: 11258,
        type: "expense",
        category: "Bills",
        date: "07 Sep",
      },
      {
        id: "s5",
        accountId: "acc-cash",
        title: "KSRTC & Uber",
        desc: "Weekend Mysuru trip",
        amount: 7500,
        type: "expense",
        category: "Transport",
        date: "04 Sep",
      },
    ],
  },
}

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
]

function cloneInitialState() {
  return {
    theme: "teal-violet",
    selectedMonth: "2026-12",
    activeView: "home",
    txFilter: "all",
    accountFilter: "all",
    showArchivedAccounts: false,
    isMasked: false,
    budgetAlertEnabled: true,
    highlightedCategory: null,
    modalType: "expense",
    modalCategory: "Food & Dining",
    modalAccountId: "acc-bank",
    editingAccountId: null,
    accountFormType: "bank",
    balanceModalAccountId: null,
    balanceMode: "opening",
    accounts: JSON.parse(JSON.stringify(INITIAL_ACCOUNTS)),
    months: JSON.parse(JSON.stringify(INITIAL_MONTHS)),
    splits: JSON.parse(JSON.stringify(INITIAL_SPLITS)),
  }
}

function loadPersistedState() {
  const fallback = cloneInitialState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.accounts) || !parsed.months) {
      return fallback
    }
    return {
      ...fallback,
      ...parsed,
      editingAccountId: null,
      balanceModalAccountId: null,
    }
  } catch {
    return fallback
  }
}

let state = loadPersistedState()

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors in static preview
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

// Formatters
const inrFull = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const inrWhole = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
})

function formatINR(num, decimals = true) {
  const abs = Math.abs(num)
  const formatted = decimals ? inrFull.format(abs) : inrWhole.format(abs)
  return `${num < 0 ? "-" : ""}₹${formatted}`
}

function formatSignedINR(num, decimals = false) {
  const sign = num > 0 ? "+" : num < 0 ? "-" : ""
  const abs = Math.abs(num)
  const formatted = decimals ? inrFull.format(abs) : inrWhole.format(abs)
  return `${sign}₹${formatted}`
}

function formatCompactINR(num) {
  const abs = Math.abs(num)
  const prefix = num < 0 ? "-" : ""
  if (abs >= 100000) return `${prefix}₹${(abs / 100000).toFixed(1)}L`
  if (abs >= 1000) return `${prefix}₹${(abs / 1000).toFixed(1)}k`
  return `${prefix}₹${Math.round(abs)}`
}

// DOM Refs
const heroAmountEl = document.getElementById("heroAmount")
const eyeToggleBtn = document.getElementById("eyeToggleBtn")
const eyeIconContainer = document.getElementById("eyeIconContainer")
const trendBadgeEl = document.getElementById("trendBadge")
const trendArrowEl = document.getElementById("trendArrow")
const trendTextEl = document.getElementById("trendText")
const monthlyIncomeChip = document.getElementById("monthlyIncomeChip")

const monthDropdownWrap = document.getElementById("monthDropdownWrap")
const monthTrigger = document.getElementById("monthTrigger")
const selectedMonthLabel = document.getElementById("selectedMonthLabel")
const monthMenu = document.getElementById("monthMenu")

const donutChartSvg = document.getElementById("donutChartSvg")
const donutCenterLabel = document.getElementById("donutCenterLabel")
const donutCenterValue = document.getElementById("donutCenterValue")
const categoryLegendEl = document.getElementById("categoryLegend")
const categoryCountLabel = document.getElementById("categoryCountLabel")

const txFilterGroup = document.getElementById("txFilterGroup")
const txFilterThumb = document.getElementById("txFilterThumb")
const txListEl = document.getElementById("txList")

const accountsEyeToggleBtn = document.getElementById("accountsEyeToggleBtn")
const accountsEyeIconContainer = document.getElementById(
  "accountsEyeIconContainer"
)
const openAccountModalBtn = document.getElementById("openAccountModalBtn")
const accountsCountBadge = document.getElementById("accountsCountBadge")
const accountsNetWorthEl = document.getElementById("accountsNetWorth")
const accountsLiquidTotalEl = document.getElementById("accountsLiquidTotal")
const accountsCreditDueEl = document.getElementById("accountsCreditDue")
const accountsAllocationBar = document.getElementById("accountsAllocationBar")
const accountsAllocationLegend = document.getElementById(
  "accountsAllocationLegend"
)
const accountFilterGroup = document.getElementById("accountFilterGroup")
const accountFilterThumb = document.getElementById("accountFilterThumb")
const accountsListEl = document.getElementById("accountsList")
const archivedAccountsSection = document.getElementById(
  "archivedAccountsSection"
)
const toggleArchivedBtn = document.getElementById("toggleArchivedBtn")
const archivedToggleLabel = document.getElementById("archivedToggleLabel")
const archivedAccountsListEl = document.getElementById("archivedAccountsList")

const navActivePill = document.getElementById("navActivePill")
const navItems = [...document.querySelectorAll(".nav-item")]

const splitListEl = document.getElementById("splitList")
const splitOwedToYou = document.getElementById("splitOwedToYou")
const splitYouOwe = document.getElementById("splitYouOwe")
const splitSummaryBadge = document.getElementById("splitSummaryBadge")

const addModalBackdrop = document.getElementById("addModalBackdrop")
const openAddModalBtn = document.getElementById("openAddModalBtn")
const closeAddModalBtn = document.getElementById("closeAddModalBtn")
const addTxForm = document.getElementById("addTxForm")
const modalTypeGroup = document.getElementById("modalTypeGroup")
const modalTypeThumb = document.getElementById("modalTypeThumb")
const modalAccountGrid = document.getElementById("modalAccountGrid")
const modalCategoryGrid = document.getElementById("modalCategoryGrid")
const txAmountInput = document.getElementById("txAmountInput")
const txTitleInput = document.getElementById("txTitleInput")
const txDescInput = document.getElementById("txDescInput")

const accountModalBackdrop = document.getElementById("accountModalBackdrop")
const closeAccountModalBtn = document.getElementById("closeAccountModalBtn")
const accountModalTitle = document.getElementById("accountModalTitle")
const accountForm = document.getElementById("accountForm")
const accountNameInput = document.getElementById("accountNameInput")
const accountTypeGrid = document.getElementById("accountTypeGrid")
const accountInitialLabel = document.getElementById("accountInitialLabel")
const accountInitialInput = document.getElementById("accountInitialInput")
const accountQuickAmounts = document.getElementById("accountQuickAmounts")
const accountNoteInput = document.getElementById("accountNoteInput")
const creditDetailsBox = document.getElementById("creditDetailsBox")
const accountCreditLimitInput = document.getElementById(
  "accountCreditLimitInput"
)
const accountDueDayInput = document.getElementById("accountDueDayInput")
const accountFormPreview = document.getElementById("accountFormPreview")
const archiveAccountBtn = document.getElementById("archiveAccountBtn")

const initialBalanceBackdrop = document.getElementById("initialBalanceBackdrop")
const closeInitialBalanceBtn = document.getElementById("closeInitialBalanceBtn")
const initialBalanceAccountMeta = document.getElementById(
  "initialBalanceAccountMeta"
)
const initialBalanceForm = document.getElementById("initialBalanceForm")
const balanceModeGroup = document.getElementById("balanceModeGroup")
const balanceModeThumb = document.getElementById("balanceModeThumb")
const initialBalanceInputLabel = document.getElementById(
  "initialBalanceInputLabel"
)
const initialBalanceInput = document.getElementById("initialBalanceInput")
const initialBalancePreview = document.getElementById("initialBalancePreview")

const privacySettingSwitch = document.getElementById("privacySettingSwitch")
const budgetAlertSwitch = document.getElementById("budgetAlertSwitch")
const resetDemoBtn = document.getElementById("resetDemoBtn")
const toastEl = document.getElementById("toastEl")

let toastTimer = null
function showToast(msg) {
  toastEl.textContent = msg
  toastEl.classList.add("show")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show")
  }, 2400)
}

const EYE_OPEN_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`
const EYE_OFF_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`

function positionSegmentedThumb(container, thumbEl, activeBtn) {
  if (!container || !thumbEl || !activeBtn) return
  const offsetLeft = activeBtn.offsetLeft - 3
  thumbEl.style.width = `${activeBtn.offsetWidth}px`
  thumbEl.style.transform = `translateX(${offsetLeft}px)`
}

function getCurrentMonthData() {
  return state.months[state.selectedMonth]
}

function getAccountById(id) {
  return state.accounts.find((acc) => acc.id === id)
}

function computeAccountMetrics(account) {
  let incomeDelta = 0
  let expenseDelta = 0
  let txCount = 0

  for (const month of Object.values(state.months)) {
    for (const tx of month.transactions) {
      if (tx.accountId !== account.id) continue
      txCount += 1
      if (tx.type === "income") incomeDelta += tx.amount
      else expenseDelta += tx.amount
    }
  }

  const activityDelta = incomeDelta - expenseDelta
  const currentBalance = account.initialBalance + activityDelta

  return {
    incomeDelta,
    expenseDelta,
    activityDelta,
    currentBalance,
    txCount,
  }
}

function computeMonthStats() {
  const month = getCurrentMonthData()
  const expenses = month.transactions.filter((t) => t.type === "expense")
  const incomes = month.transactions.filter((t) => t.type === "income")

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0)
  const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0)

  const byCat = {}
  for (const tx of expenses) {
    byCat[tx.category] = (byCat[tx.category] || 0) + tx.amount
  }

  const categoryRows = Object.entries(byCat)
    .map(([name, amount]) => ({
      name,
      amount,
      pct: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
      color: (CATEGORIES[name] && CATEGORIES[name].color) || "#94a3b8",
    }))
    .sort((a, b) => b.amount - a.amount)

  return { month, totalExpense, totalIncome, categoryRows }
}

function syncPrivacyControls() {
  const iconHtml = state.isMasked ? EYE_OFF_SVG : EYE_OPEN_SVG
  eyeIconContainer.innerHTML = iconHtml
  eyeToggleBtn.setAttribute("aria-pressed", String(state.isMasked))
  eyeToggleBtn.setAttribute(
    "aria-label",
    state.isMasked ? "Show monthly expense" : "Hide monthly expense"
  )

  accountsEyeIconContainer.innerHTML = iconHtml
  accountsEyeToggleBtn.setAttribute("aria-pressed", String(state.isMasked))
  accountsEyeToggleBtn.setAttribute(
    "aria-label",
    state.isMasked ? "Show account balances" : "Hide account balances"
  )

  privacySettingSwitch.classList.toggle("active", state.isMasked)
  privacySettingSwitch.setAttribute("aria-checked", String(state.isMasked))
}

function applyTheme(themeName) {
  document.body.setAttribute("data-theme", themeName)
  document.querySelectorAll(".theme-chip").forEach((c) => {
    c.classList.toggle("active", c.dataset.themeChoice === themeName)
  })
}

function applyActiveView(viewName) {
  state.activeView = viewName
  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.dataset.view === viewName)
  )

  navItems.forEach((btn) => {
    const isActive = btn.dataset.view === viewName
    btn.classList.toggle("active", isActive)
    btn.setAttribute("aria-current", isActive ? "page" : "false")
  })

  navActivePill.style.transform = `translateX(${activeIndex * 100}%)`

  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${viewName}`)
  })

  requestAnimationFrame(() => {
    if (viewName === "home") {
      const activeFilterBtn = txFilterGroup.querySelector(
        `.segmented-btn[data-filter="${state.txFilter}"]`
      )
      positionSegmentedThumb(txFilterGroup, txFilterThumb, activeFilterBtn)
    } else if (viewName === "accounts") {
      const activeAccFilterBtn = accountFilterGroup.querySelector(
        `.segmented-btn[data-account-filter="${state.accountFilter}"]`
      )
      positionSegmentedThumb(
        accountFilterGroup,
        accountFilterThumb,
        activeAccFilterBtn
      )
    }
  })
}

function renderMonthDropdown() {
  const current = getCurrentMonthData()
  selectedMonthLabel.textContent = current.label
  monthMenu.innerHTML = Object.entries(state.months)
    .map(
      ([key, m]) => `
      <button type="button" class="month-option ${
        key === state.selectedMonth ? "selected" : ""
      }" data-month="${key}" role="option" aria-selected="${
        key === state.selectedMonth
      }">
        <span>${escapeHtml(m.label)}</span>
        ${key === state.selectedMonth ? "<span>●</span>" : ""}
      </button>`
    )
    .join("")
}

function renderHero() {
  const { month, totalExpense, totalIncome } = computeMonthStats()

  if (state.isMasked) {
    heroAmountEl.textContent = "₹ ••••••"
    heroAmountEl.classList.add("masked")
  } else {
    heroAmountEl.textContent = formatINR(totalExpense, true)
    heroAmountEl.classList.remove("masked")
  }

  const diffPct =
    month.prevTotal > 0
      ? Math.round(((totalExpense - month.prevTotal) / month.prevTotal) * 100)
      : 0
  if (diffPct <= 0) {
    trendBadgeEl.className = "trend-pill positive"
    trendArrowEl.textContent = "↓"
    trendTextEl.textContent = `${Math.abs(diffPct)}% vs last month`
  } else {
    trendBadgeEl.className = "trend-pill negative"
    trendArrowEl.textContent = "↑"
    trendTextEl.textContent = `${diffPct}% vs last month`
  }

  monthlyIncomeChip.textContent = state.isMasked
    ? "Income: ₹ •••••"
    : `Income: ${formatINR(totalIncome, false)}`
}

function renderCategoryCard() {
  const { totalExpense, categoryRows } = computeMonthStats()
  categoryCountLabel.textContent = `${categoryRows.length} categories`

  const radius = 56
  const circumference = 2 * Math.PI * radius
  const gap = categoryRows.length > 1 ? 8 : 0

  let cumulativeOffset = 0
  const segmentsHtml = categoryRows
    .map((cat) => {
      const fraction = totalExpense > 0 ? cat.amount / totalExpense : 0
      const rawLength = fraction * circumference
      const dashLength = Math.max(0, rawLength - gap)
      const isHighlighted = state.highlightedCategory === cat.name
      const isDimmed =
        state.highlightedCategory && state.highlightedCategory !== cat.name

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
        data-category="${escapeHtml(cat.name)}"
      />`

      cumulativeOffset += rawLength
      return segment
    })
    .join("")

  donutChartSvg.innerHTML = segmentsHtml

  const activeCat = categoryRows.find(
    (c) => c.name === state.highlightedCategory
  )
  if (activeCat) {
    donutCenterLabel.textContent = activeCat.name
    donutCenterValue.textContent = state.isMasked
      ? "₹ ••••"
      : formatCompactINR(activeCat.amount)
  } else {
    donutCenterLabel.textContent = "Total"
    donutCenterValue.textContent = state.isMasked
      ? "₹ ••••"
      : formatCompactINR(totalExpense)
  }

  categoryLegendEl.innerHTML = categoryRows
    .map((cat) => {
      const isHighlighted = state.highlightedCategory === cat.name
      const isDimmed =
        state.highlightedCategory && state.highlightedCategory !== cat.name
      return `
        <li class="legend-item ${isHighlighted ? "active" : ""} ${
          isDimmed ? "dimmed" : ""
        }" data-category="${escapeHtml(cat.name)}">
          <div class="legend-left">
            <span class="legend-dot" style="background:${cat.color};color:${
              cat.color
            }"></span>
            <span class="legend-name">${escapeHtml(cat.name)}</span>
          </div>
          <div class="legend-right tabular">
            <span class="legend-amt">${
              state.isMasked ? "₹•••" : formatINR(cat.amount, false)
            }</span>
            <span class="legend-pct">${cat.pct}%</span>
          </div>
        </li>`
    })
    .join("")
}

function renderTransactions() {
  const { month } = computeMonthStats()
  const filtered = month.transactions.filter((tx) => {
    if (state.txFilter === "all") return true
    return tx.type === state.txFilter
  })

  if (filtered.length === 0) {
    txListEl.innerHTML = `<div class="glass-card empty-state">No ${escapeHtml(
      state.txFilter
    )} transactions in ${escapeHtml(month.label)}.</div>`
    return
  }

  txListEl.innerHTML = filtered
    .map((tx) => {
      const catMeta = CATEGORIES[tx.category] || CATEGORIES.Bills
      const account = tx.accountId ? getAccountById(tx.accountId) : null
      const prefix = tx.type === "income" ? "+" : "-"
      const amountDisplay = state.isMasked
        ? `${prefix}₹ ••••`
        : `${prefix}${formatINR(tx.amount, false)}`

      return `
        <article class="tx-card">
          <div class="tx-badge" style="background:${catMeta.bg}">
            ${catMeta.icon}
          </div>
          <div class="tx-mid">
            <div class="tx-title">${escapeHtml(tx.title)}</div>
            <div class="tx-desc">${escapeHtml(tx.desc)}</div>
          </div>
          <div class="tx-right">
            <div class="tx-amount tabular ${tx.type}">${amountDisplay}</div>
            <div class="tx-date tabular">${escapeHtml(tx.date)}${
              account
                ? `<span class="tx-account-tag">${escapeHtml(account.name)}</span>`
                : ""
            }</div>
          </div>
        </article>`
    })
    .join("")
}

function renderAccountCardMarkup(account) {
  const meta = ACCOUNT_TYPES[account.type] || ACCOUNT_TYPES.bank
  const metrics = computeAccountMetrics(account)
  const isCredit = account.type === "credit_card"
  const balanceClass =
    metrics.currentBalance < 0
      ? "negative"
      : isCredit
        ? "neutral"
        : metrics.currentBalance > 0
          ? "positive"
          : ""

  const deltaClass =
    metrics.activityDelta > 0
      ? "positive"
      : metrics.activityDelta < 0
        ? "negative"
        : "neutral"

  const balanceText = state.isMasked
    ? "₹ •••••"
    : formatINR(metrics.currentBalance, true)
  const initialText = state.isMasked
    ? "₹ ••••"
    : formatINR(account.initialBalance, false)
  const deltaText = state.isMasked
    ? "₹ •••"
    : formatSignedINR(metrics.activityDelta, false)

  let utilizationHtml = ""
  if (isCredit && account.creditLimit > 0) {
    const usedAmount = Math.max(0, -metrics.currentBalance)
    const usedPct = Math.min(
      100,
      Math.round((usedAmount / account.creditLimit) * 100)
    )
    const available = Math.max(0, account.creditLimit - usedAmount)
    utilizationHtml = `
      <div class="utilization-wrap">
        <div class="utilization-meta tabular">
          <span>Used ${
            state.isMasked ? "₹•••" : formatINR(usedAmount, false)
          } (${usedPct}%)</span>
          <span>Avail ${
            state.isMasked ? "₹•••" : formatINR(available, false)
          }${account.dueDay ? ` • Due ${account.dueDay}th` : ""}</span>
        </div>
        <div class="utilization-track">
          <div class="utilization-fill" style="width:${usedPct}%"></div>
        </div>
      </div>`
  }

  return `
    <article class="glass-card account-card ${
      account.isArchived ? "archived" : ""
    }">
      <div class="account-card-main">
        <div class="account-badge" style="background:${meta.bg}">
          ${meta.icon}
        </div>
        <div class="account-info">
          <div class="account-title-row">
            <span class="account-name">${escapeHtml(account.name)}</span>
            <span class="account-type-pill">${meta.label}</span>
          </div>
          ${
            account.note
              ? `<div class="account-note">${escapeHtml(account.note)}</div>`
              : ""
          }
          <div class="account-submeta tabular">
            <span>Initial: ${initialText}</span>
            <span class="account-delta ${deltaClass}">Activity ${deltaText}</span>
          </div>
        </div>
        <div class="account-balance-col">
          <div class="account-balance tabular ${balanceClass}">${balanceText}</div>
          <div class="account-tx-count tabular">${metrics.txCount} txns</div>
        </div>
      </div>
      ${utilizationHtml}
      <div class="account-actions-row">
        <div class="account-action-group">
          <button
            type="button"
            class="account-action-chip primary"
            data-action="set-initial"
            data-account-id="${account.id}"
          >
            Set Initial Balance
          </button>
          <button
            type="button"
            class="account-action-chip"
            data-action="edit-account"
            data-account-id="${account.id}"
          >
            Edit
          </button>
        </div>
        ${
          account.isArchived
            ? `<button
                type="button"
                class="account-action-chip"
                data-action="restore-account"
                data-account-id="${account.id}"
              >
                Restore
              </button>`
            : ""
        }
      </div>
    </article>`
}

function renderAccounts() {
  const activeAccounts = state.accounts.filter((a) => !a.isArchived)
  const archivedAccounts = state.accounts.filter((a) => a.isArchived)

  let netWorth = 0
  let liquidTotal = 0
  let creditDue = 0
  const typeTotals = { bank: 0, wallet: 0, cash: 0, credit_card: 0 }

  for (const acc of activeAccounts) {
    const { currentBalance } = computeAccountMetrics(acc)
    netWorth += currentBalance
    if (acc.type === "credit_card") {
      if (currentBalance < 0) creditDue += Math.abs(currentBalance)
      else liquidTotal += currentBalance
    } else {
      liquidTotal += currentBalance
    }
    typeTotals[acc.type] =
      (typeTotals[acc.type] || 0) + Math.max(0, currentBalance)
  }

  accountsCountBadge.textContent = `${activeAccounts.length} active`
  accountsNetWorthEl.textContent = state.isMasked
    ? "₹ ••••••"
    : formatINR(netWorth, true)
  accountsLiquidTotalEl.textContent = state.isMasked
    ? "₹ •••••"
    : formatINR(liquidTotal, false)
  accountsCreditDueEl.textContent = state.isMasked
    ? "₹ ••••"
    : formatINR(creditDue, false)

  const positiveSum = Object.values(typeTotals).reduce((s, v) => s + v, 0)
  const allocationEntries = Object.entries(typeTotals).filter(
    ([, val]) => val > 0
  )

  if (positiveSum > 0 && allocationEntries.length > 0) {
    accountsAllocationBar.innerHTML = allocationEntries
      .map(([type, val]) => {
        const pct = (val / positiveSum) * 100
        return `<div class="allocation-segment" style="width:${pct.toFixed(
          1
        )}%;background:${ACCOUNT_TYPES[type].color}"></div>`
      })
      .join("")

    accountsAllocationLegend.innerHTML = allocationEntries
      .map(([type, val]) => {
        const pct = Math.round((val / positiveSum) * 100)
        return `
          <span class="allocation-legend-item tabular">
            <span class="allocation-legend-dot" style="background:${ACCOUNT_TYPES[type].color}"></span>
            <span>${ACCOUNT_TYPES[type].label} ${pct}%</span>
          </span>`
      })
      .join("")
  } else {
    accountsAllocationBar.innerHTML = ""
    accountsAllocationLegend.innerHTML = `<span class="muted-caption">No positive asset balance to display</span>`
  }

  const filteredActive = activeAccounts.filter((acc) => {
    if (state.accountFilter === "all") return true
    return acc.type === state.accountFilter
  })

  if (filteredActive.length === 0) {
    const label =
      state.accountFilter === "all"
        ? "active"
        : ACCOUNT_TYPES[state.accountFilter]?.label.toLowerCase() || ""
    accountsListEl.innerHTML = `<div class="glass-card empty-state">No ${escapeHtml(
      label
    )} accounts yet. Tap + Add to create one.</div>`
  } else {
    accountsListEl.innerHTML = filteredActive
      .map((acc) => renderAccountCardMarkup(acc))
      .join("")
  }

  if (archivedAccounts.length > 0) {
    archivedAccountsSection.hidden = false
    archivedToggleLabel.textContent = `Archived Accounts (${archivedAccounts.length})`
    toggleArchivedBtn.setAttribute(
      "aria-expanded",
      String(state.showArchivedAccounts)
    )
    archivedAccountsListEl.classList.toggle("open", state.showArchivedAccounts)
    archivedAccountsListEl.innerHTML = archivedAccounts
      .map((acc) => renderAccountCardMarkup(acc))
      .join("")
  } else {
    archivedAccountsSection.hidden = true
    archivedAccountsListEl.innerHTML = ""
  }
}

function renderSplits() {
  let owedToYou = 0
  let youOwe = 0

  for (const item of state.splits) {
    if (item.settled) continue
    if (item.direction === "owed") owedToYou += item.amount
    else youOwe += item.amount
  }

  const net = owedToYou - youOwe
  splitOwedToYou.textContent = `+${formatINR(owedToYou, true)}`
  splitYouOwe.textContent = `-${formatINR(youOwe, true)}`
  splitSummaryBadge.textContent =
    net >= 0
      ? `You're owed ${formatINR(net, false)}`
      : `You owe ${formatINR(Math.abs(net), false)}`

  splitListEl.innerHTML = state.splits
    .map(
      (item) => `
      <div class="glass-card split-card">
        <div>
          <div class="split-info-title">${escapeHtml(item.group)}</div>
          <div class="split-info-sub">${escapeHtml(item.members)} • ${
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
    .join("")
}

function renderModalAccounts() {
  const activeAccounts = state.accounts.filter((a) => !a.isArchived)
  if (!activeAccounts.some((a) => a.id === state.modalAccountId)) {
    state.modalAccountId = activeAccounts[0]?.id || null
  }

  modalAccountGrid.innerHTML = activeAccounts
    .map(
      (acc) => `
      <button type="button" class="cat-chip ${
        state.modalAccountId === acc.id ? "active" : ""
      }" data-modal-account="${acc.id}">
        ${escapeHtml(acc.name)}
      </button>`
    )
    .join("")
}

function renderModalCategories() {
  const keys =
    state.modalType === "income"
      ? ["Income"]
      : ["Food & Dining", "Transport", "Bills", "Shopping"]

  if (!keys.includes(state.modalCategory)) {
    state.modalCategory = keys[0]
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
    .join("")
}

function updateAccountFormPreview() {
  if (!state.editingAccountId) {
    accountFormPreview.hidden = true
    return
  }

  const account = getAccountById(state.editingAccountId)
  if (!account) {
    accountFormPreview.hidden = true
    return
  }

  const metrics = computeAccountMetrics(account)
  const parsed = parseFloat(accountInitialInput.value)
  const nextInitial = Number.isFinite(parsed) ? parsed : account.initialBalance
  const nextCurrent = nextInitial + metrics.activityDelta

  accountFormPreview.hidden = false
  accountFormPreview.innerHTML = `
    Initial <strong class="tabular">${formatINR(nextInitial, true)}</strong>
    + Activity (<span class="tabular">${formatSignedINR(
      metrics.activityDelta,
      false
    )}</span>)
    = Current <strong class="tabular">${formatINR(nextCurrent, true)}</strong>
  `
}

function updateInitialBalancePreview() {
  const account = getAccountById(state.balanceModalAccountId)
  if (!account) return

  const metrics = computeAccountMetrics(account)
  const parsed = parseFloat(initialBalanceInput.value)
  const entered = Number.isFinite(parsed) ? parsed : 0

  let opening = entered
  let current = entered + metrics.activityDelta

  if (state.balanceMode === "reconcile") {
    current = entered
    opening = entered - metrics.activityDelta
  }

  initialBalancePreview.innerHTML = `
    Opening balance: <strong class="tabular">${formatINR(opening, true)}</strong><br />
    Linked activity (${metrics.txCount} txns): <strong class="tabular">${formatSignedINR(
      metrics.activityDelta,
      true
    )}</strong><br />
    Resulting current balance: <strong class="tabular">${formatINR(
      current,
      true
    )}</strong>
  `
}

function renderAll() {
  applyTheme(state.theme)
  syncPrivacyControls()
  budgetAlertSwitch.classList.toggle("active", state.budgetAlertEnabled)
  budgetAlertSwitch.setAttribute(
    "aria-checked",
    String(state.budgetAlertEnabled)
  )

  renderMonthDropdown()
  renderHero()
  renderCategoryCard()
  renderTransactions()
  renderAccounts()
  renderSplits()
  renderModalAccounts()
  renderModalCategories()

  const activeFilterBtn = txFilterGroup.querySelector(
    `.segmented-btn[data-filter="${state.txFilter}"]`
  )
  positionSegmentedThumb(txFilterGroup, txFilterThumb, activeFilterBtn)

  const activeAccFilterBtn = accountFilterGroup.querySelector(
    `.segmented-btn[data-account-filter="${state.accountFilter}"]`
  )
  positionSegmentedThumb(
    accountFilterGroup,
    accountFilterThumb,
    activeAccFilterBtn
  )

  const activeModalTypeBtn = modalTypeGroup.querySelector(
    `.segmented-btn[data-tx-type="${state.modalType}"]`
  )
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, activeModalTypeBtn)
}

// Event Listeners
monthTrigger.addEventListener("click", (e) => {
  e.stopPropagation()
  const isOpen = monthDropdownWrap.classList.toggle("open")
  monthTrigger.setAttribute("aria-expanded", String(isOpen))
})

monthMenu.addEventListener("click", (e) => {
  const btn = e.target.closest(".month-option")
  if (!btn) return
  state.selectedMonth = btn.dataset.month
  state.highlightedCategory = null
  monthDropdownWrap.classList.remove("open")
  monthTrigger.setAttribute("aria-expanded", "false")
  saveState()
  renderAll()
})

document.addEventListener("click", (e) => {
  if (!monthDropdownWrap.contains(e.target)) {
    monthDropdownWrap.classList.remove("open")
    monthTrigger.setAttribute("aria-expanded", "false")
  }
})

function toggleMasking() {
  state.isMasked = !state.isMasked
  saveState()
  syncPrivacyControls()
  renderHero()
  renderCategoryCard()
  renderTransactions()
  renderAccounts()
}

eyeToggleBtn.addEventListener("click", toggleMasking)
accountsEyeToggleBtn.addEventListener("click", toggleMasking)
privacySettingSwitch.addEventListener("click", toggleMasking)

function handleCategorySelect(target) {
  const el = target.closest("[data-category]")
  if (!el) return
  const cat = el.dataset.category
  state.highlightedCategory = state.highlightedCategory === cat ? null : cat
  renderCategoryCard()
}

donutChartSvg.addEventListener("click", (e) => handleCategorySelect(e.target))
categoryLegendEl.addEventListener("click", (e) =>
  handleCategorySelect(e.target)
)

txFilterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn")
  if (!btn) return
  state.txFilter = btn.dataset.filter
  txFilterGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    const active = b === btn
    b.classList.toggle("active", active)
    b.setAttribute("aria-selected", String(active))
  })
  positionSegmentedThumb(txFilterGroup, txFilterThumb, btn)
  saveState()
  renderTransactions()
})

accountFilterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn")
  if (!btn) return
  state.accountFilter = btn.dataset.accountFilter
  accountFilterGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    const active = b === btn
    b.classList.toggle("active", active)
    b.setAttribute("aria-selected", String(active))
  })
  positionSegmentedThumb(accountFilterGroup, accountFilterThumb, btn)
  saveState()
  renderAccounts()
})

toggleArchivedBtn.addEventListener("click", () => {
  state.showArchivedAccounts = !state.showArchivedAccounts
  saveState()
  renderAccounts()
})

// Bottom Navigation
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    applyActiveView(item.dataset.view)
    saveState()
  })
})

// Accounts actions
function syncAccountTypeFields() {
  accountTypeGrid.querySelectorAll("[data-acc-type]").forEach((chip) => {
    chip.classList.toggle(
      "active",
      chip.dataset.accType === state.accountFormType
    )
  })
  const isCredit = state.accountFormType === "credit_card"
  creditDetailsBox.hidden = !isCredit
  accountInitialLabel.textContent = isCredit
    ? "Initial Balance (₹, negative = owed)"
    : "Initial Balance (₹)"
}

function openAccountModal(accountId = null) {
  state.editingAccountId = accountId
  const existing = accountId ? getAccountById(accountId) : null

  if (existing) {
    accountModalTitle.textContent = "Edit Account"
    accountNameInput.value = existing.name
    state.accountFormType = existing.type
    accountInitialInput.value = String(existing.initialBalance)
    accountNoteInput.value = existing.note || ""
    accountCreditLimitInput.value = existing.creditLimit
      ? String(existing.creditLimit)
      : ""
    accountDueDayInput.value = existing.dueDay ? String(existing.dueDay) : ""
    const activeCount = state.accounts.filter((a) => !a.isArchived).length
    archiveAccountBtn.hidden = !existing.isArchived && activeCount <= 1
    archiveAccountBtn.textContent = existing.isArchived ? "Restore" : "Archive"
  } else {
    accountModalTitle.textContent = "Add Account"
    accountForm.reset()
    state.accountFormType =
      state.accountFilter !== "all" ? state.accountFilter : "bank"
    accountInitialInput.value = "0"
    archiveAccountBtn.hidden = true
  }

  syncAccountTypeFields()
  updateAccountFormPreview()
  accountModalBackdrop.classList.add("open")
  accountModalBackdrop.setAttribute("aria-hidden", "false")
  setTimeout(() => accountNameInput.focus(), 160)
}

function closeAccountModal() {
  accountModalBackdrop.classList.remove("open")
  accountModalBackdrop.setAttribute("aria-hidden", "true")
  state.editingAccountId = null
}

openAccountModalBtn.addEventListener("click", () => openAccountModal(null))
closeAccountModalBtn.addEventListener("click", closeAccountModal)
accountModalBackdrop.addEventListener("click", (e) => {
  if (e.target === accountModalBackdrop) closeAccountModal()
})

accountTypeGrid.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-acc-type]")
  if (!chip) return
  state.accountFormType = chip.dataset.accType
  syncAccountTypeFields()
})

accountQuickAmounts.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-quick-amt]")
  if (!chip) return
  accountInitialInput.value = chip.dataset.quickAmt
  updateAccountFormPreview()
})

accountInitialInput.addEventListener("input", updateAccountFormPreview)

archiveAccountBtn.addEventListener("click", () => {
  if (!state.editingAccountId) return
  const acc = getAccountById(state.editingAccountId)
  if (!acc) return
  acc.isArchived = !acc.isArchived
  saveState()
  closeAccountModal()
  renderAll()
  showToast(
    acc.isArchived ? `Archived "${acc.name}"` : `Restored "${acc.name}"`
  )
})

accountForm.addEventListener("submit", (e) => {
  e.preventDefault()
  const name = accountNameInput.value.trim()
  const initialBalance = parseFloat(accountInitialInput.value)
  const note = accountNoteInput.value.trim()
  const creditLimit = parseFloat(accountCreditLimitInput.value)
  const dueDay = parseInt(accountDueDayInput.value, 10)

  if (!name || !Number.isFinite(initialBalance)) return

  const isCredit = state.accountFormType === "credit_card"
  const existing = state.editingAccountId
    ? getAccountById(state.editingAccountId)
    : null

  if (existing) {
    existing.name = name
    existing.type = state.accountFormType
    existing.initialBalance = initialBalance
    existing.note = note
    if (isCredit) {
      existing.creditLimit = Number.isFinite(creditLimit) ? creditLimit : 0
      existing.dueDay =
        Number.isFinite(dueDay) && dueDay >= 1 && dueDay <= 31 ? dueDay : null
    } else {
      delete existing.creditLimit
      delete existing.dueDay
    }
    showToast(`Updated "${name}"`)
  } else {
    const newAccount = {
      id: `acc-${Date.now()}`,
      name,
      type: state.accountFormType,
      initialBalance,
      note,
      isArchived: false,
      ...(isCredit
        ? {
            creditLimit: Number.isFinite(creditLimit) ? creditLimit : 100000,
            dueDay:
              Number.isFinite(dueDay) && dueDay >= 1 && dueDay <= 31
                ? dueDay
                : 5,
          }
        : {}),
    }
    state.accounts.push(newAccount)
    state.modalAccountId = newAccount.id
    showToast(`Added "${name}" (${formatINR(initialBalance, false)})`)
  }

  saveState()
  closeAccountModal()
  renderAll()
})

// Set Initial Balance Drawer
function openInitialBalanceModal(accountId) {
  const account = getAccountById(accountId)
  if (!account) return

  state.balanceModalAccountId = accountId
  state.balanceMode = "opening"

  const meta = ACCOUNT_TYPES[account.type] || ACCOUNT_TYPES.bank
  initialBalanceAccountMeta.textContent = `${account.name} • ${meta.label}`

  balanceModeGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    const active = b.dataset.balanceMode === "opening"
    b.classList.toggle("active", active)
    b.setAttribute("aria-selected", String(active))
  })

  initialBalanceInputLabel.textContent = "Opening Balance (₹)"
  initialBalanceInput.value = String(account.initialBalance)
  updateInitialBalancePreview()

  initialBalanceBackdrop.classList.add("open")
  initialBalanceBackdrop.setAttribute("aria-hidden", "false")

  requestAnimationFrame(() => {
    const activeModeBtn = balanceModeGroup.querySelector(
      `.segmented-btn[data-balance-mode="opening"]`
    )
    positionSegmentedThumb(balanceModeGroup, balanceModeThumb, activeModeBtn)
  })
  setTimeout(() => {
    initialBalanceInput.focus()
    initialBalanceInput.select()
  }, 160)
}

function closeInitialBalanceModal() {
  initialBalanceBackdrop.classList.remove("open")
  initialBalanceBackdrop.setAttribute("aria-hidden", "true")
  state.balanceModalAccountId = null
}

closeInitialBalanceBtn.addEventListener("click", closeInitialBalanceModal)
initialBalanceBackdrop.addEventListener("click", (e) => {
  if (e.target === initialBalanceBackdrop) closeInitialBalanceModal()
})

balanceModeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn")
  if (!btn) return
  const account = getAccountById(state.balanceModalAccountId)
  if (!account) return

  const nextMode = btn.dataset.balanceMode
  if (nextMode === state.balanceMode) return

  const metrics = computeAccountMetrics(account)
  const currentVal = parseFloat(initialBalanceInput.value)
  const numericVal = Number.isFinite(currentVal) ? currentVal : 0

  if (nextMode === "reconcile") {
    initialBalanceInputLabel.textContent = "Actual Current Balance (₹)"
    initialBalanceInput.value = String(numericVal + metrics.activityDelta)
  } else {
    initialBalanceInputLabel.textContent = "Opening Balance (₹)"
    initialBalanceInput.value = String(numericVal - metrics.activityDelta)
  }

  state.balanceMode = nextMode
  balanceModeGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    const active = b === btn
    b.classList.toggle("active", active)
    b.setAttribute("aria-selected", String(active))
  })
  positionSegmentedThumb(balanceModeGroup, balanceModeThumb, btn)
  updateInitialBalancePreview()
})

initialBalanceInput.addEventListener("input", updateInitialBalancePreview)

initialBalanceForm.addEventListener("submit", (e) => {
  e.preventDefault()
  const account = getAccountById(state.balanceModalAccountId)
  if (!account) return

  const parsed = parseFloat(initialBalanceInput.value)
  if (!Number.isFinite(parsed)) return

  const metrics = computeAccountMetrics(account)
  account.initialBalance =
    state.balanceMode === "reconcile" ? parsed - metrics.activityDelta : parsed

  saveState()
  closeInitialBalanceModal()
  renderAll()
  showToast(
    `Initial balance for "${account.name}" set to ${formatINR(
      account.initialBalance,
      false
    )}`
  )
})

function handleAccountCardAction(e) {
  const btn = e.target.closest("[data-action]")
  if (!btn) return
  const { action, accountId } = btn.dataset
  if (action === "set-initial") {
    openInitialBalanceModal(accountId)
  } else if (action === "edit-account") {
    openAccountModal(accountId)
  } else if (action === "restore-account") {
    const acc = getAccountById(accountId)
    if (!acc) return
    acc.isArchived = false
    saveState()
    renderAll()
    showToast(`Restored "${acc.name}"`)
  }
}

accountsListEl.addEventListener("click", handleAccountCardAction)
archivedAccountsListEl.addEventListener("click", handleAccountCardAction)

// Split settle button
splitListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-split-id]")
  if (!btn) return
  const id = btn.dataset.splitId
  const target = state.splits.find((s) => s.id === id)
  if (!target) return
  target.settled = !target.settled
  saveState()
  renderSplits()
  showToast(
    target.settled
      ? `Marked "${target.group}" as settled`
      : `Reopened "${target.group}"`
  )
})

// Settings controls
document.getElementById("themePicker").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme-choice]")
  if (!btn) return
  state.theme = btn.dataset.themeChoice
  applyTheme(state.theme)
  saveState()
  showToast("Glass theme updated")
})

budgetAlertSwitch.addEventListener("click", () => {
  state.budgetAlertEnabled = !state.budgetAlertEnabled
  budgetAlertSwitch.classList.toggle("active", state.budgetAlertEnabled)
  budgetAlertSwitch.setAttribute(
    "aria-checked",
    String(state.budgetAlertEnabled)
  )
  saveState()
})

resetDemoBtn.addEventListener("click", () => {
  const currentView = state.activeView
  localStorage.removeItem(STORAGE_KEY)
  state = cloneInitialState()
  state.activeView = currentView
  renderAll()
  applyActiveView(currentView)
  showToast("Sample data restored")
})

// Add Transaction Drawer
function openAddModal() {
  renderModalAccounts()
  renderModalCategories()
  addModalBackdrop.classList.add("open")
  addModalBackdrop.setAttribute("aria-hidden", "false")
  const activeModalTypeBtn = modalTypeGroup.querySelector(
    `.segmented-btn[data-tx-type="${state.modalType}"]`
  )
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, activeModalTypeBtn)
  setTimeout(() => txAmountInput.focus(), 160)
}

function closeAddModal() {
  addModalBackdrop.classList.remove("open")
  addModalBackdrop.setAttribute("aria-hidden", "true")
}

openAddModalBtn.addEventListener("click", openAddModal)
closeAddModalBtn.addEventListener("click", closeAddModal)
addModalBackdrop.addEventListener("click", (e) => {
  if (e.target === addModalBackdrop) closeAddModal()
})

modalTypeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".segmented-btn")
  if (!btn) return
  state.modalType = btn.dataset.txType
  modalTypeGroup.querySelectorAll(".segmented-btn").forEach((b) => {
    b.classList.toggle("active", b === btn)
  })
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, btn)
  renderModalCategories()
})

modalAccountGrid.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-modal-account]")
  if (!chip) return
  state.modalAccountId = chip.dataset.modalAccount
  renderModalAccounts()
})

modalCategoryGrid.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-modal-cat]")
  if (!chip) return
  state.modalCategory = chip.dataset.modalCat
  renderModalCategories()
})

addTxForm.addEventListener("submit", (e) => {
  e.preventDefault()
  const amount = parseFloat(txAmountInput.value)
  const title = txTitleInput.value.trim()
  const desc = txDescInput.value.trim() || `${state.modalCategory} • UPI`

  if (!amount || amount <= 0 || !title) return

  const month = getCurrentMonthData()
  const shortMonth = month.label.split(" ")[0]
  month.transactions.unshift({
    id: `tx-${Date.now()}`,
    accountId: state.modalAccountId,
    title,
    desc,
    amount,
    type: state.modalType,
    category: state.modalType === "income" ? "Income" : state.modalCategory,
    date: `02 ${shortMonth}`,
  })

  addTxForm.reset()
  saveState()
  closeAddModal()
  renderAll()
  showToast(`Added ${formatINR(amount, false)} to ${month.label}`)
})

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return
  if (addModalBackdrop.classList.contains("open")) closeAddModal()
  if (accountModalBackdrop.classList.contains("open")) closeAccountModal()
  if (initialBalanceBackdrop.classList.contains("open")) {
    closeInitialBalanceModal()
  }
  monthDropdownWrap.classList.remove("open")
  monthTrigger.setAttribute("aria-expanded", "false")
})

window.addEventListener("resize", () => {
  const activeFilterBtn = txFilterGroup.querySelector(
    `.segmented-btn[data-filter="${state.txFilter}"]`
  )
  positionSegmentedThumb(txFilterGroup, txFilterThumb, activeFilterBtn)

  const activeAccFilterBtn = accountFilterGroup.querySelector(
    `.segmented-btn[data-account-filter="${state.accountFilter}"]`
  )
  positionSegmentedThumb(
    accountFilterGroup,
    accountFilterThumb,
    activeAccFilterBtn
  )

  const activeModalTypeBtn = modalTypeGroup.querySelector(
    `.segmented-btn[data-tx-type="${state.modalType}"]`
  )
  positionSegmentedThumb(modalTypeGroup, modalTypeThumb, activeModalTypeBtn)
})

renderAll()
applyActiveView(state.activeView)
