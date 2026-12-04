// 1. ကိုယ့် Firebase Console ထဲက Config ကို ဒီနေရာမှာ အစားထိုးထည့်ပါ
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Firebase Initialize
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const ratesRef = db.ref("goldenBridge/ratesConfig");

// App State (ပုံမှန်အခြေအနေမှာ ဘာမှ မနှိပ်ထားဘဲ အဖြူရောင်၊ KBZPay Box ဖျောက်ထားမည်)
const state = {
  gbRate: 140.0,
  customRate: 140.0,
  defaultRateType: "golden",
  level: null,
  levelRates: {
    "Standard": null,
    "VIP / Custom": null,
    "Bulk": null
  },
  paymentMethod: null,
  lastUpdated: "-"
};

const paymentData = {
  KBZPay: {
    title: "KBZPay အချက်အလက်",
    name: "M. M. K",
    account: "09971132629",
    viber: "0949413209",
    viberHref: "viber://chat?number=95949413209"
  }
};

// Get Active Rate
function getActiveRate() {
  const customLevelRate = state.level ? state.levelRates[state.level] : null;
  if (typeof customLevelRate === "number" && !isNaN(customLevelRate) && customLevelRate > 0) {
    return customLevelRate;
  }
  if (state.level === "VIP / Custom") {
    return Number(state.customRate) || 140.0;
  }
  return state.defaultRateType === "custom"
    ? (Number(state.customRate) || 140.0)
    : (Number(state.gbRate) || 140.0);
}

// Format Number
function fmt2(num) {
  const n = Number(num) || 0;
  return n.toFixed(2);
}

// Render UI
function renderUI() {
  document.getElementById("gbRateDisplay").textContent = fmt2(state.gbRate);
  document.getElementById("customRateDisplay").textContent = fmt2(state.customRate);

  const activeRate = getActiveRate();
  document.getElementById("activeRateText").textContent = `${fmt2(activeRate)} MMK`;
  document.getElementById("lastUpdated").textContent = `နောက်ဆုံးပြင်ဆင်ချိန်: ${state.lastUpdated}`;

  // Sync admin inputs if not focused
  const gbInput = document.getElementById("adminGbRate");
  const customInput = document.getElementById("adminCustomRate");
  const levelRateInput = document.getElementById("adminLevelRate");
  const defaultSelect = document.getElementById("defaultRateSelect");

  if (document.activeElement !== gbInput) gbInput.value = state.gbRate;
  if (document.activeElement !== customInput) customInput.value = state.customRate;
  if (document.activeElement !== levelRateInput) {
    const lr = state.level ? state.levelRates[state.level] : null;
    levelRateInput.value = lr ? lr : "";
  }
  defaultSelect.value = state.defaultRateType;

  // Level buttons: Standard -> Green, Others -> Black, Unselected -> White
  document.querySelectorAll(".level-btn").forEach((btn) => {
    const lvl = btn.dataset.level;
    const isSelected = state.level === lvl;
    btn.classList.remove("active-green", "active-black");
    if (isSelected) {
      if (lvl === "Standard") {
        btn.classList.add("active-green");
      } else {
        btn.classList.add("active-black");
      }
    }
  });

  // Payment buttons: KBZPay -> Green, Others -> Black, Unselected -> White
  document.querySelectorAll(".pay-btn").forEach((btn) => {
    const method = btn.dataset.method;
    const isSelected = state.paymentMethod === method;
    btn.classList.remove("active-green", "active-black");
    if (isSelected) {
      if (method === "KBZPay") {
        btn.classList.add("active-green");
      } else {
        btn.classList.add("active-black");
      }
    }
  });

  // Show Payment Details ONLY when KBZPay is clicked; hide otherwise
  const detailsBox = document.getElementById("paymentDetailsBox");
  if (state.paymentMethod === "KBZPay") {
    const pInfo = paymentData.KBZPay;
    document.getElementById("payTitle").textContent = pInfo.title;
    document.getElementById("payName").textContent = pInfo.name;
    document.getElementById("payAccount").textContent = pInfo.account;
    document.getElementById("payViber").textContent = pInfo.viber;
    document.getElementById("viberLinkBtn").href = pInfo.viberHref;
    detailsBox.style.display = "block";
  } else {
    detailsBox.style.display = "none";
  }

  // Recalculate if THB has value
  const thbVal = parseFloat(document.getElementById("thbInput").value);
  if (!isNaN(thbVal) && thbVal > 0) {
    const mmkVal = thbVal * activeRate;
    document.getElementById("mmkInput").value = fmt2(mmkVal);
    document.getElementById("summarySend").textContent = `${fmt2(thbVal)} THB`;
    document.getElementById("summaryReceive").textContent = `${fmt2(mmkVal)} MMK`;
  } else {
    document.getElementById("summarySend").textContent = "0.00 THB";
    document.getElementById("summaryReceive").textContent = "0.00 MMK";
  }

  const payLabel = state.paymentMethod || "-";
  const lvlLabel = state.level || "-";
  document.getElementById("summarySelection").textContent = `${payLabel} • ${lvlLabel}`;
}

// Listen Real-time Changes from Firebase
ratesRef.on("value", (snapshot) => {
  const statusEl = document.getElementById("connectionStatus");
  statusEl.textContent = "Online Sync";
  statusEl.classList.add("online");

  const data = snapshot.val();
  if (data) {
    if (typeof data.gbRate === "number") state.gbRate = data.gbRate;
    if (typeof data.customRate === "number") state.customRate = data.customRate;
    if (data.defaultRateType) state.defaultRateType = data.defaultRateType;
    if (data.levelRates) {
      state.levelRates = {
        "Standard": data.levelRates["Standard"] ?? null,
        "VIP / Custom": data.levelRates["VIP / Custom"] ?? null,
        "Bulk": data.levelRates["Bulk"] ?? null
      };
    }
    if (data.lastUpdated) state.lastUpdated = data.lastUpdated;
  } else {
    const nowStr = new Date().toLocaleString();
    ratesRef.set({
      gbRate: 140.0,
      customRate: 140.0,
      defaultRateType: "golden",
      levelRates: {
        "Standard": null,
        "VIP / Custom": null,
        "Bulk": null
      },
      lastUpdated: nowStr
    });
  }
  renderUI();
}, (err) => {
  const statusEl = document.getElementById("connectionStatus");
  statusEl.textContent = "Offline / Error";
  console.error(err);
});

// Save Rates from Admin Controls to Firebase
document.getElementById("saveRatesBtn").addEventListener("click", () => {
  const newGb = parseFloat(document.getElementById("adminGbRate").value);
  const newCustom = parseFloat(document.getElementById("adminCustomRate").value);
  const newLevelValRaw = document.getElementById("adminLevelRate").value.trim();
  const newLevelVal = newLevelValRaw === "" ? null : parseFloat(newLevelValRaw);

  const activeLvlKey = state.level || "Standard";
  const updatedLevelRates = {
    ...state.levelRates,
    [activeLvlKey]: (newLevelVal !== null && !isNaN(newLevelVal) && newLevelVal > 0) ? newLevelVal : null
  };

  const nowStr = new Date().toLocaleString();

  ratesRef.update({
    gbRate: (!isNaN(newGb) && newGb > 0) ? newGb : state.gbRate,
    customRate: (!isNaN(newCustom) && newCustom > 0) ? newCustom : state.customRate,
    levelRates: updatedLevelRates,
    lastUpdated: nowStr
  }).then(() => {
    alert("Rate များကို Online Database ထဲ သိမ်းဆည်းပြီးပါပြီ။");
  }).catch((e) => {
    alert("သိမ်းဆည်းရာတွင် အမှားရှိနေပါသည်: " + e.message);
  });
});

// Default Rate Setting Change
document.getElementById("defaultRateSelect").addEventListener("change", (e) => {
  const selected = e.target.value;
  ratesRef.update({
    defaultRateType: selected,
    lastUpdated: new Date().toLocaleString()
  });
});

// Transaction Level Buttons
document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const clickedLevel = btn.dataset.level;
    state.level = state.level === clickedLevel ? null : clickedLevel;
    renderUI();
  });
});

// Payment Method Buttons
document.querySelectorAll(".pay-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const clickedMethod = btn.dataset.method;
    state.paymentMethod = state.paymentMethod === clickedMethod ? null : clickedMethod;
    renderUI();
  });
});

// Calculator THB -> MMK
document.getElementById("thbInput").addEventListener("input", (e) => {
  const thb = parseFloat(e.target.value);
  const rate = getActiveRate();
  if (!isNaN(thb) && thb >= 0) {
    const mmk = thb * rate;
    document.getElementById("mmkInput").value = fmt2(mmk);
    document.getElementById("summarySend").textContent = `${fmt2(thb)} THB`;
    document.getElementById("summaryReceive").textContent = `${fmt2(mmk)} MMK`;
  } else {
    document.getElementById("mmkInput").value = "";
    document.getElementById("summarySend").textContent = "0.00 THB";
    document.getElementById("summaryReceive").textContent = "0.00 MMK";
  }
});

// Calculator MMK -> THB
document.getElementById("mmkInput").addEventListener("input", (e) => {
  const mmk = parseFloat(e.target.value);
  const rate = getActiveRate();
  if (!isNaN(mmk) && mmk >= 0 && rate > 0) {
    const thb = mmk / rate;
    document.getElementById("thbInput").value = fmt2(thb);
    document.getElementById("summarySend").textContent = `${fmt2(thb)} THB`;
    document.getElementById("summaryReceive").textContent = `${fmt2(mmk)} MMK`;
  } else {
    document.getElementById("thbInput").value = "";
    document.getElementById("summarySend").textContent = "0.00 THB";
    document.getElementById("summaryReceive").textContent = "0.00 MMK";
  }
});

// Top Up Preview Calc
document.getElementById("topupCalcBtn").addEventListener("click", () => {
  const amt = parseFloat(document.getElementById("topupThbInput").value) || 0;
  const result = amt * getActiveRate();
  document.getElementById("topupResult").textContent = `ရရှိမည့်ပမာဏ: ${fmt2(result)} MMK`;
});

// Bottom Navigation
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    document.querySelectorAll(".page").forEach((sec) => {
      sec.classList.toggle("active", sec.id === targetId);
    });
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

document.getElementById("backToMainBtn").addEventListener("click", () => {
  document.querySelector('.nav-btn[data-target="page-main"]').click();
});

// Copy Helper
window.copyText = function (elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const text = el.textContent.trim();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert("Copy ကူးပြီးပါပြီ: " + text);
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
};

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  alert("Copy ကူးပြီးပါပြီ: " + text);
}

// Initial Render
renderUI();
    
