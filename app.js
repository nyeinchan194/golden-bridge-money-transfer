:root {
  --navy: #0a192f;
  --navy-light: #13294b;
  --gold: #d4af37;
  --gold-soft: #f5e6b3;
  --pearl: #f8f9fa;
  --white: #ffffff;
  --emerald: #0f9d58;
  --emerald-soft: #e6f4ea;
  --text-dark: #102033;
  --text-muted: #5c6b7c;
  --border-color: #dce3ec;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: var(--pearl);
  color: var(--text-dark);
  padding-bottom: 84px;
  overflow-x: hidden;
}

.app-shell {
  max-width: 520px;
  margin: 0 auto;
  min-height: 100vh;
  background-color: var(--pearl);
}

/* Header */
.top-header {
  background: linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%);
  color: var(--white);
  padding: 18px 16px 22px;
  border-bottom: 3px solid var(--gold);
}

.brand-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.brand-badge {
  background-color: rgba(212, 175, 55, 0.18);
  color: var(--gold-soft);
  border: 1px solid var(--gold);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.status-pill {
  background-color: var(--emerald);
  color: var(--white);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.app-title {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.4px;
  color: var(--gold-soft);
}

.updated-text {
  margin-top: 6px;
  font-size: 12px;
  color: #d6e0eb;
}

/* Pages */
.page {
  display: none;
  padding: 14px;
}

.page.active {
  display: block;
}

/* Rate Cards */
.rate-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.rate-card {
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 4px 12px rgba(10, 25, 47, 0.08);
}

.gold-card {
  background: linear-gradient(145deg, #fffdf5, var(--gold-soft));
  border: 1.5px solid var(--gold);
}

.navy-card {
  background: linear-gradient(145deg, var(--navy-light), var(--navy));
  color: var(--white);
  border: 1.5px solid var(--gold);
}

.rate-label {
  font-size: 12px;
  font-weight: 700;
  opacity: 0.9;
}

.rate-value {
  font-size: 24px;
  font-weight: 800;
  margin: 6px 0;
  color: var(--emerald);
}

.navy-card .rate-value {
  color: var(--gold-soft);
}

.rate-sub {
  font-size: 11px;
  opacity: 0.8;
}

/* Active Rate Banner */
.active-rate-box {
  background-color: var(--emerald-soft);
  border: 1px solid var(--emerald);
  color: var(--emerald);
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  margin-bottom: 12px;
}

/* Cards & Sections */
.card {
  background-color: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(10, 25, 47, 0.04);
}

.section-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 10px;
  border-left: 4px solid var(--gold);
  padding-left: 8px;
}

.sub-title {
  font-size: 14px;
  font-weight: 700;
    color: var(--navy);
  margin-bottom: 8px;
}

/* Pills & Payment Methods */
.pill-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill-btn {
  flex: 1;
  min-width: 85px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background-color: var(--pearl);
  color: var(--text-dark);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.pill-btn.active {
  background-color: var(--navy);
  color: var(--gold-soft);
  border-color: var(--gold);
}

.method-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.method-btn {
  padding: 10px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background-color: var(--pearl);
  color: var(--text-dark);
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.method-btn.active {
  background-color: var(--emerald);
  color: var(--white);
  border-color: var(--emerald);
}

/* Inputs & Summary */
.calc-row {
  margin-bottom: 12px;
}

.calc-row label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 5px;
}

.calc-row input,
.calc-row select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  font-size: 15px;
  background-color: var(--pearl);
  color: var(--text-dark);
}

.calc-row input:focus,
.calc-row select:focus {
  outline: none;
  border-color: var(--navy);
  background-color: var(--white);
}

.summary-box {
  background-color: var(--pearl);
  border: 1px dashed var(--gold);
  border-radius: 12px;
  padding: 12px;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  padding: 4px 0;
}

/* Buttons & Notes */
.primary-btn {
  width: 100%;
  padding: 11px;
  border: none;
  border-radius: 10px;
  background-color: var(--emerald);
  color: var(--white);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 4px;
}

.secondary-btn {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--navy);
  border-radius: 10px;
  background-color: transparent;
  color: var(--navy);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 8px;
}

.helper-note {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
  margin-bottom: 10px;
}

.result-text {
  margin-top: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--navy);
}

.info-banner {
  background-color: var(--gold-soft);
  color: var(--navy);
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 12px;
}

.divider {
  border: none;
  border-top: 1px solid var(--border-color);
  margin: 14px 0;
}

.simple-list {
  list-style: none;
  margin-top: 10px;
  font-size: 13px;
}

.simple-list li {
  padding: 6px 8px;
  background-color: var(--pearl);
  border-radius: 8px;
  margin-bottom: 6px;
}

.hidden {
  display: none !important;
}

/* Bottom Navigation Fixed at Bottom */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: 100%;
  max-width: 520px;
  height: 62px;
  background-color: var(--navy);
  border-top: 2px solid var(--gold);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  z-index: 9999;
}

.nav-btn {
  background: transparent;
  border: none;
  color: #d6e0eb;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.nav-btn.active {
  color: var(--gold);
  background-color: rgba(212, 175, 55, 0.16);
}
.payment-detail-box {
  margin-top: 12px;
  padding: 14px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1.5px solid #d4af37;
}
.pd-title {
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 8px;
}
.pd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.pd-copy-btn {
  background: #0f172a;
  color: #facc15;
  border: none;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
}
.pd-note {
  font-size: 12px;
  color: #475569;
  margin-bottom: 10px;
}
.pd-actions {
  display: flex;
  gap: 8px;
}
.pd-btn {
  flex: 1;
  text-align: center;
  text-decoration: none;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.pd-viber {
  background: #7360f2;
  color: #ffffff;
}
.pd-telegram {
  background: #059669;
  color: #ffffff;
}
