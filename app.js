// GOLDEN BRIDGE MONEY TRANSFER - Step 12: Firebase Auth + Realtime DB + Offline Cache

const STORAGE_KEY = "GBMT_RATE_CACHE_V1";

// Firebase Console -> Project settings -> Your apps (Web) မှ ရရှိသော Config ကို ဤနေရာတွင် ထည့်ပါ
const FIREBASE_CONFIG = {
  
  apiKey: "AIzaSyCSnp-EGKTwuWw5MKURHcWd9uqmur4kSVQ",
    authDomain: "golden-bridge-mt.firebaseapp.com",
    databaseURL: "https://golden-bridge-mt-default-rtdb.firebaseio.com",
    projectId: "golden-bridge-mt",
    storageBucket: "golden-bridge-mt.firebasestorage.app",
    messagingSenderId: "597876942113",
    appId: "1:597876942113:web:cbcb1c5a368ab57f45ca60",
    measurementId: "G-51KG1CX49V",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  appId: ""
};

const DEFAULT_STATE = {
  goldenRate: 120.0,
  customRate: 121.5,
  levelOverrides: {
    standard: null,
    vip: null,
    bulk: null
  },
  selectedLevel: "standard",
  selectedMethod: "KBZPay",
  rateSource: "golden",
  lastUpdated: new Date().toLocaleString("en-GB"),
  isAdminUnlocked: false,
  approvedCustomers: []
};

function loadCachedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      levelOverrides: {
        ...DEFAULT_STATE.levelOverrides,
        ...(parsed.levelOverrides || {})
      }
    };
  } catch (err) {
    return { ...DEFAULT_STATE };
  }
}

function saveCachedState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Cache save failed:", err);
  }
}

let appState = loadCachedState();

// Firebase Initialization (Only when apiKey & databaseURL are provided)
let firebaseReady = false;
let fbAuth = null;
let fbDb = null;

if (
  typeof firebase !== "undefined" &&
  FIREBASE_CONFIG.apiKey &&
  FIREBASE_CONFIG.databaseURL
) {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
     = firebase.auth();
    fbDb = firebase.database();
    firebafbAuthseReady = true;
  } catch (e) {
    console.warn("Firebase init warning:", e);
  }
}

// DOM Elements
const goldenRateDisplay = document.getElementById("goldenRateDisplay");
const customRateDisplay = document.getElementById("customRateDisplay");
const activeRateDisplay = document.getElementById("activeRateDisplay");
const lastUpdatedEl = document.getElementById("lastUpdated");
const connectionStatusEl = document.getElementById("connectionStatus");

const thbInput = document.getElementById("thbInput");
const mmkInput = document.getElementById("mmkInput");
const sendDisplay = document.getElementById("sendDisplay");
const receiveDisplay = document.getElementById("receiveDisplay");
const selectionSummary = document.getElementById("selectionSummary");

const authStatusBox = document.getElementById("authStatusBox");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const adminPanel = document.getElementById("adminPanel");

const editGoldenRate = document.getElementById("editGoldenRate");
const editCustomRate = document.getElementById("editCustomRate");
const editLevelRate = document.getElementById("editLevelRate");
const saveRatesBtn = document.getElementById("saveRatesBtn");

const newCustomerEmail = document.getElementById("newCustomerEmail");
const createCustomerBtn = document.getElementById("createCustomerBtn");
const customerList = document.getElementById("customerList");

const defaultRateSourceSelect = document.getElementById("defaultRateSource");

function getActiveRate() {
  const override = appState.levelOverrides[appState.selectedLevel];
  if (typeof override === "number" && !Number.isNaN(override) && override > 0) {
    return override;
  }
  return appState.rateSource === "custom" ? appState.customRate : appState.goldenRate;
}

function updateNetworkStatus() {
  if (!connectionStatusEl) return;
  if (navigator.onLine) {
    connectionStatusEl.textContent = firebaseReady ? "Online • Firebase Sync" : "Online • Cached";
    connectionStatusEl.style.backgroundColor = "#0f9d58";
  } else {
    connectionStatusEl.textContent = "Offline • Last Rate";
    connectionStatusEl.style.backgroundColor = "#d4af37";
  }
}

function renderCustomers() {
  if (!customerList) return;
  customerList.innerHTML = "";
  (appState.approvedCustomers || []).forEach((email) => {
    const li = document.createElement("li");
    li.textContent = `Approved Customer: ${email}`;
    customerList.appendChild(li);
  });
}

function renderAdminUI() {
  if (appState.isAdminUnlocked) {
    authStatusBox.textContent = firebaseReady
      ? "Status: Authenticated Admin (Firebase Online)"
      : "Status: Local Mode (Firebase Config မထည့်ရသေးပါ)";
    adminPanel.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    loginBtn.classList.add("hidden");
    editGoldenRate.value = appState.goldenRate;
    editCustomRate.value = appState.customRate;
    const curOverride = appState.levelOverrides[appState.selectedLevel];
    editLevelRate.value = curOverride ? curOverride : "";
  } else {
    authStatusBox.textContent = "Status: Guest / Rate Viewer";
    adminPanel.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginBtn.classList.remove("hidden");
  }
  renderCustomers();
}

function renderAll() {
  const activeRate = getActiveRate();

  goldenRateDisplay.textContent = Number(appState.goldenRate).toFixed(2);
  customRateDisplay.textContent = Number(appState.customRate).toFixed(2);
  activeRateDisplay.textContent = `${Number(activeRate).toFixed(2)} MMK`;
  lastUpdatedEl.textContent = appState.lastUpdated || "-";

  if (defaultRateSourceSelect) {
    defaultRateSourceSelect.value = appState.rateSource;
  }

  document.querySelectorAll("#levelGroup .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.level === appState.selectedLevel);
  });

  document.querySelectorAll("#paymentGroup .method-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.method === appState.selectedMethod);
  });

  selectionSummary.textContent = `${appState.selectedMethod} • ${appState.selectedLevel.toUpperCase()}`;

  const thbVal = parseFloat(thbInput.value);
  if (!Number.isNaN(thbVal) && thbVal >= 0) {
    calculateFromTHB(thbVal);
  } else {
    sendDisplay.textContent = "0.00 THB";
    receiveDisplay.textContent = "0.00 MMK";
  }

  renderAdminUI();
  updateNetworkStatus();
}

function calculateFromTHB(thbValue) {
  const rate = getActiveRate();
  const mmkValue = thbValue * rate;
  mmkInput.value = thbValue > 0 ? mmkValue.toFixed(2) : "";
  sendDisplay.textContent = `${thbValue.toFixed(2)} THB`;
  receiveDisplay.textContent = `${mmkValue.toFixed(2)} MMK`;
}

function calculateFromMMK(mmkValue) {
  const rate = getActiveRate();
  if (!rate || rate <= 0) return;
  const thbValue = mmkValue / rate;
  thbInput.value = mmkValue > 0 ? thbValue.toFixed(2) : "";
  sendDisplay.textContent = `${thbValue.toFixed(2)} THB`;
  receiveDisplay.textContent = `${mmkValue.toFixed(2)} MMK`;
}

// Calculator Events
thbInput.addEventListener("input", (e) => {
  const val = parseFloat(e.target.value);
  if (Number.isNaN(val) || val < 0) {
    mmkInput.value = "";
    sendDisplay.textContent = "0.00 THB";
    receiveDisplay.textContent = "0.00 MMK";
    return;
  }
  calculateFromTHB(val);
});

mmkInput.addEventListener("input", (e) => {
  const val = parseFloat(e.target.value);
  if (Number.isNaN(val) || val < 0) {
    thbInput.value = "";
    sendDisplay.textContent = "0.00 THB";
    receiveDisplay.textContent = "0.00 MMK";
    return;
  }
  calculateFromMMK(val);
});

// Level & Payment Selection
document.getElementById("levelGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-btn");
  if (!btn) return;
  appState.selectedLevel = btn.dataset.level;
  saveCachedState(appState);
  renderAll();
});

document.getElementById("paymentGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".method-btn");
  if (!btn) return;
  appState.selectedMethod = btn.dataset.method;
  saveCachedState(appState);
  renderAll();
});

// Bottom Navigation
document.querySelectorAll(".bottom-nav .nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    const isAlreadyActive = btn.classList.contains("active");

    document.querySelectorAll(".bottom-nav .nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));

    if (isAlreadyActive) {
      document.getElementById("page-home").classList.add("active");
    } else {
 btn.classList.add("active");
      document.getElementById(targetId).classList.add("active");
    }
  });
});

// Admin Login / Logout
loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("authEmail").value.trim();
  const pass = document.getElementById("authPassword").value.trim();
  if (!email || !pass) {
    authStatusBox.textContent = "Email နှင့် Password ရိုက်ထည့်ပါ။";
    return;
  }

  if (firebaseReady && fbAuth) {
    try {
      await fbAuth.signInWithEmailAndPassword(email, pass);
      document.getElementById("authPassword").value = "";
      appState.isAdminUnlocked = true;
      saveCachedState(appState);
      renderAll();
    } catch (err) {
      authStatusBox.textContent = `Login မအောင်မြင်ပါ: ${err.message}`;
    }
  } else {
    appState.isAdminUnlocked = true;
    document.getElementById("authPassword").value = "";
    saveCachedState(appState);
    renderAll();
  }
});

logoutBtn.addEventListener("click", async () => {
  if (firebaseReady && fbAuth) {
    try {
      await fbAuth.signOut();
    } catch (err) {
      console.warn(err);
    }
    }
  }
  appState.isAdminUnlocked = false;
  saveCachedState(appState);
  renderAll();
});

// Save Rates (Firebase + Local Cache)
saveRatesBtn.addEventListener("click", async () => {
  if (!appState.isAdminUnlocked) return;
  const gRate = parseFloat(editGoldenRate.value);
  const cRate = parseFloat(editCustomRate.value);
  const lRateRaw = editLevelRate.value.trim();

  if (Number.isNaN(gRate) || gRate <= 0 || Number.isNaN(cRate) || cRate <= 0) {
    alert("Golden Bridge Rate နှင့် Custom Rate ကို 0 ထက်ကြီးသော ဂဏန်းထည့်ပါ။");
    return;
  }

  appState.goldenRate = gRate;
  appState.customRate = cRate;

  if (lRateRaw === "") {
    appState.levelOverrides[appState.selectedLevel] = null;
  } else {
    const lRate = parseFloat(lRateRaw);
    if (!Number.isNaN(lRate) && lRate > 0) {
      appState.levelOverrides[appState.selectedLevel] = lRate;
    }
  }

  appState.lastUpdated = new Date().toLocaleString("en-GB");
  saveCachedState(appState);

  if (firebaseReady && fbDb) {
    try {
      await fbDb.ref("rates").set({
        goldenRate: appState.goldenRate,
        customRate: appState.customRate,
        levelOverrides: appState.levelOverrides,
        lastUpdated: appState.lastUpdated
      });
    } catch (err) {
      alert(`Firebase Sync Warning: ${err.message}`);
    }
  }

  renderAll();
  alert("Rate များ သိမ်းဆည်းပြီးပါပြီ။");
});

// Add Approved Customer Email
createCustomerBtn.addEventListener("click", async () => {
  if (!appState.isAdminUnlocked) return;
  const custEmail = newCustomerEmail.value.trim().toLowerCase();
  if (!custEmail || !custEmail.includes("@")) {
    alert("မှန်ကန်သော Customer Email ရိုက်ထည့်ပါ။");
    return;
  }
  if (!appState.approvedCustomers.includes(custEmail)) {
    appState.approvedCustomers.push(custEmail);
    saveCachedState(appState);
    if (firebaseReady && fbDb) {
      try {
        await fbDb.ref("approvedCustomers").set(appState.approvedCustomers);
      } catch (err) {
        console.warn(err);
            }
    }
    newCustomerEmail.value = "";
    renderCustomers();
  }
});

// Realtime Listener from Firebase
if (firebaseReady && fbDb) {
  fbDb.ref("rates").on("value", (snap) => {
    const data = snap.val();
    if (!data) return;
    if (typeof data.goldenRate === "number") appState.goldenRate = data.goldenRate;
    if (typeof data.customRate === "number") appState.customRate = data.customRate;
    if (data.levelOverrides) {
      appState.levelOverrides = {
        ...appState.levelOverrides,
        ...data.levelOverrides
      };
    }
    if (data.lastUpdated) appState.lastUpdated = data.lastUpdated;
    saveCachedState(appState);
    renderAll();
  });

  fbDb.ref("approvedCustomers").on("value", (snap) => {
    const list = snap.val();
    if (Array.isArray(list)) {
      appState.approvedCustomers = list;
      saveCachedState(appState);
      renderCustomers();
    }
    });

  if (fbAuth) {
    fbAuth.onAuthStateChanged((user) => {
      appState.isAdminUnlocked = Boolean(user);
      saveCachedState(appState);
      renderAdminUI();
    });
  }
}

// Top Up Preview (Demo Calculation Only)
document.getElementById("topupPreviewBtn").addEventListener("click", () => {
  const amt = parseFloat(document.getElementById("topupAmount").value);
  const resEl = document.getElementById("topupResult");
  if (Number.isNaN(amt) || amt <= 0) {
    resEl.textContent = "ကျေးဇူးပြု၍ မှန်ကန်သော THB ပမာဏ ရိုက်ထည့်ပါ။";
    return;
  }
  const mmk = amt * getActiveRate();
  resEl.textContent = `Preview (${appState.selectedMethod}): ${amt.toFixed(2)} THB ≈ ${mmk.toFixed(2)} MMK (Payment Gateway မချိတ်ဆက်ရသေးပါ)`;
});

// Settings
if (defaultRateSourceSelect) {
  defaultRateSourceSelect.addEventListener("change", (e) => {
    appState.rateSource = e.target.value;
    saveCachedState(appState);
    renderAll();
  });
}

document.getElementById("backHomeBtn").addEventListener("click", () => {
  document.querySelectorAll(".bottom-nav .nav-btn").forEach((b) => b.classList.remove("active"));
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById("page-home").classList.add("active");
});

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);

saveCachedState(appState);
renderAll();
const PAYMENT_CONTACT_INFO = {
  KBZPay: {
    label: "KBZPay အချက်အလက်",
    account: "09971132629",
    viberNumber: "0949413209",
    note: "KBZPay QR ကို Scan ဖတ်၍ (သို့မဟုတ် နံပါတ် Copy ယူ၍) ငွေလွှဲပြီး Viber မှ Slip ပို့ပေးပါ။",
    paymentQr: "kbzpay-qr.jpg",
    viberQr: "viber-qr.jpg",
    viberUrl: "viber://chat?number=%2B95949413209",
    telegramUrl: "#"
  },
  WavePay: {
    label: "WavePay အချက်အလက်",
    account: "09971132629",
    viberNumber: "0949413209",
    note: "ငွေလွှဲပြီးပါက Viber မှ Slip ပို့ပေးပါ။",
    paymentQr: "kbzpay-qr.jpg",
    viberQr: "viber-qr.jpg",
    viberUrl: "viber://chat?number=%2B95949413209",
    telegramUrl: "#"
  },
  Banking: {
    label: "Bank Transfer အချက်အလက်",
    account: "09971132629",
    viberNumber: "0949413209",
    note: "ဘဏ်အကောင့်အတွက် Viber မှ ဆက်သွယ်မေးမြန်းပါ။",
    paymentQr: "kbzpay-qr.jpg",
    viberQr: "viber-qr.jpg",
    viberUrl: "viber://chat?number=%2B95949413209",
    telegramUrl: "#"
  },
  Cash: {
    label: "Cash အချက်အလက်",
    account: "09971132629",
    viberNumber: "0949413209",
    note: "ငွေသားဖြင့် ဆက်သွယ်ရန် Viber မှ ဆက်သွယ်ပါ။",
    paymentQr: "kbzpay-qr.jpg",
    viberQr: "viber-qr.jpg",
    viberUrl: "viber://chat?number=%2B95949413209",
    telegramUrl: "#"
  }
};

function copyTextFallback(text, btnEl) {
  if (!text) return;
  const markCopied = () => {
    if (!btnEl) return;
    const oldText = btnEl.textContent;
    btnEl.textContent = "Copied!";
    setTimeout(() => {
      btnEl.textContent = oldText || "Copy";
    }, 1500);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(markCopied).catch(() => {
      fallbackExecCopy(text, markCopied);
    });
  } else {
    fallbackExecCopy(text, markCopied);
  }
}

function fallbackExecCopy(text, doneCb) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    if (doneCb) doneCb();
  } catch (e) {
    console.warn("Copy failed:", e);
  }
  document.body.removeChild(ta);
}

function ensureViberRowExists(box) {
  if (!box || document.getElementById("pdViberNumber")) return;
  const firstRow = box.querySelector(".pd-row");
  if (!firstRow) return;

  const viberRow = document.createElement("div");
  viberRow.className = "pd-row";
  viberRow.innerHTML = `
    <span>Viber ဖုန်းနံပါတ်:</span>
    <strong id="pdViberNumber">0949413209</strong>
    <button type="button" id="copyViberBtn" class="pd-copy-btn">Copy</button>
  `;
  firstRow.insertAdjacentElement("afterend", viberRow);
}

function renderPaymentDetail(methodName) {
  const box = document.getElementById("paymentDetailBox");
  if (!box) return;
  const info = PAYMENT_CONTACT_INFO[methodName];
  if (!info) {
    box.style.display = "none";
    return;
  }

  ensureViberRowExists(box);

  const titleEl = document.getElementById("pdTitle");
  const accEl = document.getElementById("pdAccount");
  const viberNumEl = document.getElementById("pdViberNumber");
  const noteEl = document.getElementById("pdNote");
  const payQrEl = document.getElementById("pdPaymentQr");
  const viberQrEl = document.getElementById("pdViberQr");
  const viberLinkEl = document.getElementById("pdViberLink");
  const tgLinkEl = document.getElementById("pdTelegramLink");

  if (titleEl) titleEl.textContent = info.label;
  if (accEl) accEl.textContent = info.account;
  if (viberNumEl) viberNumEl.textContent = info.viberNumber;
  if (noteEl) noteEl.textContent = info.note;
  if (payQrEl && info.paymentQr) payQrEl.src = info.paymentQr;
  if (viberQrEl && info.viberQr) viberQrEl.src = info.viberQr;
  if (viberLinkEl) viberLinkEl.href = info.viberUrl;
  if (tgLinkEl) {
    tgLinkEl.href = info.telegramUrl;
    if (info.telegramUrl === "#") tgLinkEl.style.display = "none";
  }

  box.style.display = "block";
}

document.addEventListener("click", (e) => {
  const target = e.target;
  if (!target) return;

  if (target.id === "copyAccountBtn") {
    const accText = document.getElementById("pdAccount")?.textContent?.trim() || "";
    copyTextFallback(accText, target);
    return;
  }

  if (target.id === "copyViberBtn") {
    const viberText = document.getElementById("pdViberNumber")?.textContent?.trim() || "";
    copyTextFallback(viberText, target);
    return;
  }

  const btnText = target.textContent?.trim();
  if (btnText && PAYMENT_CONTACT_INFO[btnText]) {
    renderPaymentDetail(btnText);
  }
});

setTimeout(() => {
  const currentMethod =
    (typeof appState !== "undefined" && appState.selectedMethod) || "KBZPay";
  renderPaymentDetail(currentMethod);
}, 200);
// --- Override KPay Name (M. M. K), KPay No & Viber No ---
(function () {
  const UPDATED_INFO = {
    name: "M. M. K",
    kpayNo: "09971132629",
    viberNo: "0949413209",
    viberUrl: "viber://chat?number=%2B95949413209"
  };

  if (typeof PAYMENT_CONTACT_INFO !== "undefined") {
    Object.keys(PAYMENT_CONTACT_INFO).forEach((key) => {
      PAYMENT_CONTACT_INFO[key].account = UPDATED_INFO.kpayNo;
      PAYMENT_CONTACT_INFO[key].viberNumber = UPDATED_INFO.viberNo;
      PAYMENT_CONTACT_INFO[key].viberUrl = UPDATED_INFO.viberUrl;
    });
  }

  function applyCustomAccountDisplay() {
    const box = document.getElementById("paymentDetailBox");
    if (!box) return;

    const firstRow = box.querySelector(".pd-row");
    if (firstRow && !document.getElementById("pdAccountNameRow")) {
      const nameRow = document.createElement("div");
      nameRow.id = "pdAccountNameRow";
      nameRow.className = "pd-row";
      nameRow.innerHTML = `
        <span>Name:</span>
        <strong id="pdAccountName">${UPDATED_INFO.name}</strong>
      `;
      firstRow.insertAdjacentElement("beforebegin", nameRow);
    }

    const nameEl = document.getElementById("pdAccountName");
    const accEl = document.getElementById("pdAccount");
    const viberEl = document.getElementById("pdViberNumber");
    const viberLinkEl = document.getElementById("pdViberLink");

    if (nameEl) nameEl.textContent = UPDATED_INFO.name;
    if (accEl) accEl.textContent = UPDATED_INFO.kpayNo;
    if (viberEl) viberEl.textContent = UPDATED_INFO.viberNo;
    if (viberLinkEl) viberLinkEl.href = UPDATED_INFO.viberUrl;
  }

  document.addEventListener("click", () => {
    setTimeout(applyCustomAccountDisplay, 30);
  });

  setTimeout(applyCustomAccountDisplay, 250);
})();
// --- Update Viber Number to +660949413209 & Sync Copy / Link ---
(function () {
  const NEW_VIBER_NO = "+660949413209";
  // Viber scheme တွင် '+' ကို %2B အဖြစ် ထည့်သွင်းထားပါသည်
  const NEW_VIBER_URL = "viber://chat?number=%2B660949413209";

  if (typeof PAYMENT_CONTACT_INFO !== "undefined") {
    Object.keys(PAYMENT_CONTACT_INFO).forEach((key) => {
      PAYMENT_CONTACT_INFO[key].viberNumber = NEW_VIBER_NO;
      PAYMENT_CONTACT_INFO[key].viberUrl = NEW_VIBER_URL;
    });
  }

  function syncNewViberDisplay() {
    const viberEl = document.getElementById("pdViberNumber");
    const viberLinkEl = document.getElementById("pdViberLink");

    if (viberEl) viberEl.textContent = NEW_VIBER_NO;
    if (viberLinkEl) viberLinkEl.href = NEW_VIBER_URL;
  }

  function copyValueDirect(text, btnEl) {
    if (!text) return;
    const markCopied = () => {
      if (!btnEl) return;
      const prev = btnEl.textContent;
      btnEl.textContent = "Copied!";
      setTimeout(() => {
        btnEl.textContent = prev || "Copy";
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (cb) cb();
    } catch (_) {}
    document.body.removeChild(ta);
  }

  document.addEventListener(
    "click",
    (e) => {
      const target = e.target;
      if (!target) return;

      // Viber နံပါတ်ဘေးက Copy ခလုတ်နှိပ်ရင် +660949413209 ကို Copy ကူးပေးမည်
      if (target.id === "copyViberBtn") {
        e.preventDefault();
        e.stopPropagation();
        copyValueDirect(NEW_VIBER_NO, target);
        return;
      }

      // Viber ဆက်သွယ်ရန် ခလုတ်နှိပ်ရင် Preview ထဲ Error မတက်အောင် Copy ကူးပြီး ထိန်းညှိပေးမည်
      const link = target.closest ? target.closest("#pdViberLink") : null;
      if (link) {
        link.setAttribute("href", NEW_VIBER_URL);
        const noteEl = document.getElementById("pdNote");
        copyValueDirect(NEW_VIBER_NO, null);
        if (noteEl) {
          const oldNote = noteEl.textContent;
          noteEl.textContent = "Viber No Copied! (" + NEW_VIBER_NO + ")";
          setTimeout(() => {
            noteEl.textContent = oldNote;
          }, 2200);
        }

        const isLocalPreview =
          window.location.protocol === "http:" &&
          (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost");

        if (isLocalPreview) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }

      setTimeout(syncNewViberDisplay, 30);
    },
    true
  );

  setTimeout(syncNewViberDisplay, 250);
})();
// --- Show Payment Detail Box ONLY when a payment method button is clicked ---
(function () {
  const box = document.getElementById("paymentDetailBox");
  if (!box) return;

  // Page စဖွင့်ချင်းမှာ ဖျောက်ထားမည်
  box.style.display = "none";

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!target) return;

    const btn = target.closest ? target.closest("button, [data-method]") : null;
    if (!btn) return;

    const methodAttr = btn.getAttribute("data-method");
    const btnText = (btn.textContent || "").trim();
    const matchedMethod =
      methodAttr ||
      (typeof PAYMENT_CONTACT_INFO !== "undefined" && PAYMENT_CONTACT_INFO[btnText]
        ? btnText
        : "");

    if (matchedMethod && typeof renderPaymentDetail === "function") {
      renderPaymentDetail(matchedMethod);
      box.style.display = "block";
    }
  });
})();



