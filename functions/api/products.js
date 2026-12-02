<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
<title>Seller Ecosystem Portal - rorraxy</title>
<link rel="icon" type="image/png" href="https://pub-508ef1e45bab487aadde85a1dba202c4.r2.dev/rorraxyfree/rorraxy.png">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#000000">
<script src="/ecosystem-core.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<style>
:root {
  --bg: #000000;
  --card: #08080e;
  --gold: linear-gradient(135deg, #bf953f 0%, #fcf6ba 25%, #b38728 50%, #fbf5b7 75%, #aa771c 100%);
  --shimmer: linear-gradient(110deg, #bf953f 0%, #fcf6ba 20%, #b38728 40%, #fff8d6 50%, #aa771c 65%, #fcf6ba 85%, #bf953f 100%);
  --gold-solid: #d4af37;
  --pink: #ff2a85;
  --pink-grad: linear-gradient(135deg, #ff2a85 0%, #ff479b 100%);
  --white: #ffffff;
  --gray: #9ca3af;
  --surface: rgba(255, 255, 255, 0.032);
  --border: rgba(212, 175, 55, 0.14);
  --font: 'Poppins', sans-serif;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html, body {
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  background: #000000 !important;
  color: var(--white);
  font-family: var(--font);
  min-height: 100vh;
  font-size: 14px;
  -webkit-font-smoothing: antialiased;
}

body {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 16px 12px 92px 12px;
  text-transform: uppercase;
}

.main-container {
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.app-view {
  display: none;
  width: 100%;
  animation: fadeIn 0.22s ease-out;
}

.app-view.active {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes goldShimmer {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes cardSweep {
  0% { left: -100%; }
  60%, 100% { left: 160%; }
}

@keyframes goldenSpring {
  0% { transform: scale(0.62); opacity: 0.65; box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.45); }
  100% { transform: scale(1.12); opacity: 1; box-shadow: 0 0 18px 4px rgba(252, 246, 186, 0.35); }
}

.shimmer-text, .gold-title {
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 4s ease-in-out infinite;
}

.dashboard-header {
  text-align: center;
  margin: 0 auto 14px auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
}

.header-logo-img {
  width: 60px;
  height: 60px;
  object-fit: contain;
  background: #000000;
}

.dashboard-header h1 {
  font-size: 1.15rem;
  letter-spacing: 1.2px;
}

.info-card {
  background: linear-gradient(160deg, #0b0b12 0%, #06060a 100%);
  border: none;
  border-radius: 18px;
  padding: 18px 15px;
  margin-bottom: 14px;
  width: 100%;
  text-align: left;
  position: relative;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.55);
}

.info-card-shimmer {
  box-shadow: 0 10px 35px rgba(212, 175, 55, 0.08);
}

.info-card-title {
  font-size: 0.82rem;
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 4s infinite;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 9px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.1);
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  width: 100%;
}

.mode-box {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.015) 100%);
  border: none;
  border-radius: 14px;
  padding: 18px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.22s, background 0.22s;
  text-align: center;
}

.mode-box::after, .cat-box::after {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(252, 246, 186, 0.09), transparent);
  transform: skewX(-20deg);
  animation: cardSweep 4.2s infinite;
  pointer-events: none;
}

.mode-box i {
  font-size: 1.4rem;
  background: var(--gold);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.mode-box span {
  font-size: 0.68rem;
  font-weight: 700;
  color: #fff;
}

.mode-box:hover, .mode-box.clicked {
  background: linear-gradient(145deg, rgba(212, 175, 55, 0.18) 0%, rgba(255, 42, 133, 0.12) 100%);
  transform: translateY(-2px);
}

.mode-box.clicked i, .mode-box.clicked span {
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  width: 100%;
}

@media (max-width: 640px) {
  .category-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
}

@media (max-width: 400px) {
  .category-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.cat-box {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.038) 0%, rgba(255, 255, 255, 0.012) 100%);
  border: none;
  border-radius: 14px;
  padding: 15px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  min-height: 80px;
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: transform 0.22s, background 0.22s;
}

.cat-box i {
  font-size: 1.3rem;
  background: var(--gold);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1;
}

.cat-box span {
  font-size: 0.62rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.25;
  word-break: break-word;
}

.cat-box:hover, .cat-box.clicked {
  background: linear-gradient(145deg, rgba(212, 175, 55, 0.2) 0%, rgba(255, 42, 133, 0.14) 100%);
  transform: translateY(-2px);
}

.cat-box.clicked i, .cat-box.clicked span {
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.commission-notice {
  background: rgba(212, 175, 55, 0.06);
  border: none;
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.68rem;
  color: #e5e7eb;
}

.net-preview-strip {
  margin-top: 8px;
  padding: 8px 11px;
  border-radius: 10px;
  background: rgba(46, 213, 115, 0.07);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.65rem;
  color: #4ade80;
  font-weight: 700;
  text-transform: none;
}

.free-shipping-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(52, 211, 153, 0.14);
  color: #34d399;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.4px;
}

.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.page-btn {
  min-width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--surface);
  border: none;
  color: var(--gray);
  font-size: 0.7rem;
  font-weight: 700;
  cursor: pointer;
}

.page-btn.active {
  background: var(--gold);
  color: #000;
}

.step-tracker {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0 auto 16px auto;
  width: 100%;
  max-width: 430px;
}

.step-item {
  flex: 1;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--card);
  text-align: center;
  font-size: 0.64rem;
  font-weight: 700;
  color: var(--gray);
  transition: all 0.2s;
}

.step-item.active {
  background: rgba(212, 175, 55, 0.14);
  color: var(--gold-solid);
}

.step-item.completed {
  background: rgba(46, 213, 115, 0.12);
  color: #2ed573;
}

.step-progress-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 12px;
  padding: 10px;
  background: var(--card);
  border-radius: 14px;
}

.step-prog-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  flex: 1;
}

.step-prog-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--gray);
}

.step-prog-item.active .step-prog-circle {
  background: var(--gold);
  color: #000;
}

.step-prog-item.completed .step-prog-circle {
  background: rgba(46, 213, 115, 0.22);
  color: #4ade80;
}

.step-prog-title {
  font-size: 0.54rem;
  font-weight: 600;
  color: var(--gray);
}

.step-prog-item.active .step-prog-title {
  color: var(--gold-solid);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 10px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group.full-width {
  grid-column: span 2;
}

.form-group label {
  font-size: 0.66rem;
  font-weight: 700;
  color: #e5e7eb;
  display: flex;
  align-items: center;
  gap: 4px;
  letter-spacing: 0.3px;
}

.req-star {
  color: #ff2a85;
  font-weight: 900;
  font-size: 0.82rem;
  line-height: 1;
}

.form-control, .form-select, textarea.form-control, .clean-input {
  width: 100%;
  background: #0e0e16 !important;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 11px 13px;
  color: #ffffff !important;
  font-size: 0.82rem;
  outline: none;
  font-family: var(--font);
  text-transform: none;
  transition: border-color 0.2s, background 0.2s;
  -webkit-appearance: none;
  appearance: none;
}

.form-control::placeholder, textarea.form-control::placeholder {
  color: #6b7280 !important;
  opacity: 1;
}

.form-control:focus, .form-select:focus, .clean-input:focus {
  border-color: rgba(212, 175, 55, 0.38);
  background: #12121d !important;
}

input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type=number] {
  -moz-appearance: textfield;
}

input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
textarea:-webkit-autofill,
select:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 1000px #0e0e16 inset !important;
  -webkit-text-fill-color: #ffffff !important;
  caret-color: #ffffff !important;
  transition: background-color 5000s ease-in-out 0s;
}

.flag-discount-group {
  display: flex;
  align-items: center;
  background: #0e0e16;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.flag-discount-group:focus-within {
  border-color: rgba(212, 175, 55, 0.38);
}

.flag-country-select {
  background: rgba(212, 175, 55, 0.08);
  color: #fff;
  border: none;
  padding: 11px 8px 11px 10px;
  font-size: 0.82rem;
  font-weight: 700;
  outline: none;
  cursor: pointer;
  max-width: 145px;
}

.flag-country-select option {
  background: #09090f;
  color: #fff;
}

.flag-discount-input {
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  flex: 1;
}

.logo-upload-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  background: rgba(212, 175, 55, 0.04);
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 14px;
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
}

.logo-upload-hero:hover {
  background: rgba(212, 175, 55, 0.09);
}

.logo-avatar-ring {
  position: relative;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  border: 2px solid var(--gold-solid);
  flex-shrink: 0;
  overflow: visible;
  background: linear-gradient(145deg, #161622, #09090f);
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-avatar-ring img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

.email-initial-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.55rem;
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 4s infinite;
  text-transform: uppercase;
  user-select: none;
}

.logo-cam-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--gold);
  color: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.68rem;
  border: 2px solid #07070b;
}

@media (max-width: 600px) {
  .logo-upload-hero { gap: 12px; padding: 10px 12px; }
  .logo-avatar-ring { width: 54px; height: 54px; }
  .email-initial-avatar { font-size: 1.35rem; }
}

.clean-phone-group {
  display: flex;
  align-items: center;
  background: #0e0e16;
  border-radius: 12px;
  overflow: hidden;
}

.country-code-select {
  background: transparent;
  color: var(--gold-solid);
  border: none;
  padding: 11px 8px 11px 11px;
  font-size: 0.8rem;
  font-weight: 700;
  outline: none;
  cursor: pointer;
  max-width: 118px;
}

.country-code-select option {
  background: #07070b;
  color: #fff;
}

.phone-control {
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  flex: 1;
}

.turnstile-bottom-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-top: 4px;
}

.turnstile-clip {
  width: 298px;
  height: 63px;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.status-msg {
  font-size: 0.7rem;
  text-transform: none;
  display: none;
  text-align: center;
  padding: 8px 10px;
  border-radius: 8px;
  margin-top: 6px;
}

.status-msg.error {
  color: #ff6b6b;
  background: rgba(255, 77, 77, 0.12);
}

.status-msg.success {
  color: #4ade80;
  background: rgba(74, 222, 128, 0.12);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.62rem;
  font-weight: 800;
}

.status-pill.pending {
  background: rgba(255, 193, 7, 0.14);
  color: #ffc107;
}

.status-pill.approved {
  background: rgba(46, 213, 115, 0.14);
  color: #2ed573;
}

.status-pill.rejected {
  background: rgba(255, 77, 77, 0.14);
  color: #ff4d4d;
}

.preview-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  width: 100%;
}

.preview-card {
  position: relative;
  width: 92px;
  height: 92px;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(145deg, #12121b, #09090f);
  flex-shrink: 0;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
}

.preview-card.video-card {
  width: 142px;
  height: 92px;
}

.preview-card img, .preview-card video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.preview-dur-badge {
  position: absolute;
  bottom: 4px;
  left: 5px;
  background: rgba(0, 0, 0, 0.78);
  color: #fcf6ba;
  font-size: 0.55rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 6px;
  pointer-events: none;
}

.preview-del-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.85);
  color: #fff;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.preview-del-btn:hover {
  background: var(--pink);
}

.preview-card.uploading::before {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(8, 8, 14, 0.68);
  z-index: 2;
}

.preview-card.uploading::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border-radius: 50%;
  background: var(--shimmer);
  background-size: 220% auto;
  z-index: 3;
  animation: goldenSpring 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) infinite alternate;
}

.upload-box {
  border: none !important;
  border-radius: 16px;
  padding: 18px 12px;
  text-align: center;
  cursor: pointer;
  background: linear-gradient(145deg, rgba(212, 175, 55, 0.07) 0%, rgba(255, 255, 255, 0.02) 100%);
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  position: relative;
  overflow: hidden;
  transition: all 0.24s;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.upload-box::after {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 55%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(252, 246, 186, 0.1), transparent);
  transform: skewX(-20deg);
  animation: cardSweep 3.8s infinite;
}

.upload-box:hover {
  transform: translateY(-2px);
  background: linear-gradient(145deg, rgba(212, 175, 55, 0.13) 0%, rgba(255, 255, 255, 0.03) 100%);
}

.upload-box i {
  font-size: 1.55rem;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 3.5s infinite;
}

.upload-box p {
  font-size: 0.7rem;
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 3.5s infinite;
  letter-spacing: 0.4px;
}

.video-max-label {
  font-size: 0.66rem;
  font-weight: 800;
  color: #fcf6ba;
  letter-spacing: 0.5px;
  margin: 4px 0 6px 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sku-auto-strip {
  background: rgba(212, 175, 55, 0.045);
  border-radius: 12px;
  padding: 11px 12px;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.btn-gold {
  background: var(--shimmer);
  background-size: 220% auto;
  animation: goldShimmer 3.5s ease-in-out infinite;
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  color: #000;
  font-weight: 800;
  font-size: 0.76rem;
  cursor: pointer;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.18);
  transition: transform 0.18s;
}

.btn-gold:hover:not(:disabled) {
  transform: translateY(-1px);
}

.btn-gold:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  animation: none;
}

.btn-pink {
  background: var(--pink-grad);
  border: none;
  border-radius: 12px;
  padding: 10px 14px;
  color: #fff;
  font-weight: 800;
  font-size: 0.72rem;
  cursor: pointer;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
  border: none;
  padding: 9px 13px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.7rem;
  cursor: pointer;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
  width: 100%;
}

.stat-card {
  background: linear-gradient(155deg, #0e0e18 0%, #08080e 100%);
  border: none;
  border-radius: 18px;
  padding: 22px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  min-height: 142px;
  width: 100%;
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.55);
}

.stat-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 18px;
  padding: 1px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.22), transparent, rgba(252, 246, 186, 0.16));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.stat-card h3 {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  line-height: 1.3;
}

.stat-card .value {
  font-size: 1.52rem;
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 4s infinite;
  word-break: break-word;
}

.graph-container {
  width: 100%;
  height: 54px;
  position: relative;
  margin-top: 2px;
}

.graph-container canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
  }
  .stat-card {
    padding: 16px 10px;
    min-height: 124px;
  }
  .stat-card h3 {
    font-size: 0.6rem;
  }
  .stat-card .value {
    font-size: 1.25rem;
  }
  .graph-container {
    height: 44px;
  }
}

.qr-mini-btn {
  background: var(--shimmer);
  background-size: 220% auto;
  animation: goldShimmer 3.5s ease-in-out infinite;
  border: none;
  border-radius: 99px;
  padding: 7px 18px;
  color: #000;
  font-weight: 800;
  font-size: 0.7rem;
  letter-spacing: 0.8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 4px 14px rgba(212, 175, 55, 0.22);
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
}

.seller-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.72rem;
  text-align: left;
  white-space: nowrap;
}

.seller-table th, .seller-table td {
  padding: 10px 8px;
}

.seller-table tbody tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.02);
}

.seller-table th {
  font-weight: 800;
  background: var(--gold);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.seller-table td {
  text-transform: none;
  color: var(--white);
}

.prod-thumb {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  object-fit: cover;
  background: #000;
}

.pricing-sub-box {
  background: rgba(255, 255, 255, 0.022);
  border: 1px solid rgba(212, 175, 55, 0.12);
  border-radius: 14px;
  padding: 13px;
  margin-bottom: 12px;
}

.pricing-sub-header {
  font-size: 0.66rem;
  font-weight: 800;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 4s infinite;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}

.seller-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background: #050508;
  border-top: 1px solid rgba(212, 175, 55, 0.14);
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 8px 4px calc(8px + env(safe-area-inset-bottom, 0px)) 4px;
  z-index: 1000;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  background: transparent !important;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  cursor: pointer;
  padding: 4px 2px;
  position: relative;
}

.nav-item i {
  font-size: 1.22rem;
  margin-bottom: 3px;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 3.5s ease-in-out infinite;
  transition: transform 0.2s;
}

.nav-item span {
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.35px;
  background: var(--shimmer);
  background-size: 220% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: goldShimmer 3.5s ease-in-out infinite;
}

.nav-item.active i {
  transform: translateY(-2px);
  background: none !important;
  -webkit-background-clip: initial !important;
  -webkit-text-fill-color: var(--pink) !important;
  color: var(--pink) !important;
  animation: none !important;
}

.nav-item.active span {
  background: none !important;
  -webkit-background-clip: initial !important;
  -webkit-text-fill-color: var(--pink) !important;
  color: var(--pink) !important;
  animation: none !important;
}

.slim-toast {
  position: fixed;
  bottom: 84px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: rgba(12, 12, 18, 0.97);
  border: 1px solid rgba(212, 175, 55, 0.45);
  color: #fff;
  padding: 11px 18px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: none;
  z-index: 99999;
  display: flex;
  align-items: center;
  gap: 8px;
  opacity: 0;
  pointer-events: none;
  transition: all 0.25s ease;
  max-width: 92vw;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.85);
}

.slim-toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.verification-24h-banner {
  width: 100%;
  background: linear-gradient(145deg, rgba(212, 175, 55, 0.11) 0%, rgba(10, 10, 16, 0.98) 65%, rgba(255, 42, 133, 0.08) 100%);
  border-radius: 18px;
  padding: 28px 18px;
  margin-bottom: 16px;
  text-align: center;
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.65);
}

.v24-icon-ring {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(212, 175, 55, 0.13);
  color: var(--gold-solid);
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px auto;
  box-shadow: 0 0 24px rgba(212, 175, 55, 0.18);
}

.v24-title-large {
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.v24-text {
  font-size: 0.78rem;
  color: #d1d5db;
  text-transform: none;
  line-height: 1.6;
  max-width: 480px;
  margin: 0 auto;
}

@media (max-width: 520px) {
  .v24-title-large { font-size: 1.25rem; }
}

.borderless-verify-wrap {
  width: 100%;
  max-width: 430px;
  margin: 0 auto;
  padding: 6px 4px;
  text-align: left;
}

.verify-center-header {
  text-align: center;
  margin-bottom: 16px;
}

.verify-center-header h2 {
  font-size: 1rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.verify-center-header p {
  font-size: 0.66rem;
  color: var(--gray);
  text-transform: none;
}

.email-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px;
  width: 100%;
}

.email-providers-hint {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.56rem;
  color: var(--gray);
  text-transform: none;
}

.email-providers-hint span {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: var(--card);
  padding: 2px 6px;
  border-radius: 6px;
  color: #d6d6e2;
}

.email-providers-hint i {
  font-size: 0.64rem;
  color: var(--gold-solid);
}

@media (max-width: 600px) {
  .form-grid { grid-template-columns: 1fr; gap: 8px; }
  .form-group.full-width { grid-column: span 1; }
  body { padding: 14px 10px 84px 10px; }
}
</style>
</head>
<body>
<div class="main-container">
<header class="dashboard-header">
<img src="https://pub-508ef1e45bab487aadde85a1dba202c4.r2.dev/rorraxyfree/rorraxy.png" alt="Logo" class="header-logo-img">
<h1 id="mainPortalTitle" class="shimmer-text">SELLER PORTAL</h1>
</header>

<!-- VIEW 1: SETTINGS -->
<div id="view-settings" class="app-view active">
<div id="settings-panel-info" style="width:100%">
<div class="step-tracker" id="topStepTracker">
<div class="step-item active" id="stepTracker1">1. VERIFICATION</div>
<div class="step-item" id="stepTracker2">2. PROFILE &amp; INFO</div>
</div>

<div class="borderless-verify-wrap" id="verificationSection">
<div class="verify-center-header">
<h2 class="shimmer-text"><i class="fa-solid fa-crown"></i> SELLER VERIFICATION</h2>
<p>Verify your identity using email &amp; mobile number</p>
</div>
<form id="magicLinkForm" style="width:100%;display:flex;flex-direction:column;gap:12px" novalidate>
<div class="form-group">
<div class="email-label-row">
<label style="width:auto">EMAIL ADDRESS<span class="req-star">*</span></label>
<div class="email-providers-hint">
<span><i class="fa-brands fa-google"></i> Gmail</span>
<span><i class="fa-brands fa-yahoo"></i> Yahoo</span>
<span><i class="fa-brands fa-microsoft"></i> Outlook</span>
<span><i class="fa-brands fa-apple"></i> Apple</span>
</div>
</div>
<input type="email" class="clean-input" id="sellerEmail" placeholder="name@example.com" required>
</div>
<div class="form-group">
<label>MOBILE NUMBER<span class="req-star">*</span></label>
<div class="clean-phone-group">
<select class="country-code-select" id="countryDialCode"></select>
<input type="tel" class="form-control phone-control" id="sellerPhone" placeholder="Mobile number" pattern="[0-9]*" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')" required>
</div>
</div>
<div id="formStatus" class="status-msg"></div>
<button type="submit" class="btn-gold" id="sendLinkBtn" style="width:100%;padding:12px">SEND 6-DIGIT CODE <i class="fa-solid fa-paper-plane"></i></button>
<div class="turnstile-bottom-wrap"><div class="turnstile-clip"><div class="cf-turnstile" data-sitekey="0x4AAAAAAGYVWyF9x23SfIId" data-theme="dark"></div></div></div>
</form>
</div>

<div class="borderless-verify-wrap" id="magicCodeVerifySection" style="display:none">
<div class="verify-center-header">
<h2 class="shimmer-text"><i class="fa-solid fa-key"></i> ENTER 6-DIGIT CODE</h2>
<p>Enter the verification code sent to your email</p>
</div>
<div style="background:rgba(212,175,55,.06);padding:10px;border-radius:10px;text-align:center;margin-bottom:10px">
<span style="font-size:.6rem;color:var(--gold-solid);font-weight:700">VERIFICATION CODE</span>
<div id="displayMagicCode" style="font-size:1.35rem;font-weight:800;letter-spacing:6px;color:#fff;margin:4px 0">------</div>
<button type="button" class="btn-secondary" onclick="autoFillMagicCode()" style="padding:5px 11px;font-size:.6rem"><i class="fa-solid fa-bolt"></i> AUTO-FILL</button>
</div>
<form id="otpVerifyForm" style="display:flex;flex-direction:column;gap:10px">
<div class="form-group">
<label>6-DIGIT CODE<span class="req-star">*</span></label>
<input type="text" class="clean-input" id="inputMagicCode" placeholder="000000" maxlength="6" pattern="[0-9]*" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')" required style="text-align:center;letter-spacing:5px;font-weight:800;font-size:1.1rem">
</div>
<div id="otpStatusMsg" class="status-msg"></div>
<button type="submit" class="btn-gold" id="verifyOtpBtn" style="width:100%;padding:12px">VERIFY <i class="fa-solid fa-lock"></i></button>
</form>
</div>

<div class="info-card info-card-shimmer" id="businessInfoSection" style="display:none">
<div class="info-card-title"><span><i class="fa-solid fa-id-card"></i> <span id="cardTitleText">SELLER PROFILE &amp; BUSINESS DETAILS</span></span></div>

<div id="profilePreviewSection" style="display:none">
<div id="pending24hBanner" class="verification-24h-banner" style="display:none">
<div class="v24-icon-ring"><i class="fa-solid fa-clock"></i></div>
<h2 class="v24-title-large shimmer-text">24 HOURS PENDING</h2>
<p class="v24-text">Your seller profile and documents are under review. Your dashboard will unlock automatically once approved.</p>
</div>

<div style="display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px">
<div style="display:flex;align-items:center;gap:12px">
<div class="logo-avatar-ring" style="width:54px;height:54px">
<img src="" alt="" id="prevLogo" style="display:none">
<span id="prevLogoInitial" class="email-initial-avatar">S</span>
</div>
<div>
<h2 id="prevBrandName" class="gold-title" style="font-size:1rem">--</h2>
<p id="prevBusinessDesc" style="font-size:.66rem;color:var(--gray);text-transform:none;margin-top:2px">--</p>
</div>
</div>
<div id="approvalBadgeWrap"></div>
</div>
<div class="form-grid">
<div class="stat-card" style="min-height:auto;padding:12px"><label style="font-size:.54rem" class="gold-title">EMAIL</label><span id="prevEmail" style="font-size:.66rem;text-transform:none;word-break:break-all">--</span></div>
<div class="stat-card" style="min-height:auto;padding:12px"><label style="font-size:.54rem" class="gold-title">WHATSAPP</label><span id="prevWhatsapp" style="font-size:.66rem">--</span></div>
<div class="stat-card" style="min-height:auto;padding:12px"><label style="font-size:.54rem" class="gold-title">COUNTRY</label><span id="prevCountry" style="font-size:.66rem">--</span></div>
<div class="stat-card" style="min-height:auto;padding:12px"><label style="font-size:.54rem" class="gold-title">SELLER ID</label><span id="prevSellerId" style="font-size:.66rem;color:var(--gold-solid);word-break:break-all">--</span></div>
</div>
<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:4px">
<button type="button" class="btn-secondary" onclick="switchToEditMode()"><i class="fa-solid fa-pen-to-square"></i> EDIT</button>
<button type="button" class="btn-gold" id="enterDashboardBtn" onclick="switchTab('dashboard')" style="display:none">HOME <i class="fa-solid fa-arrow-right"></i></button>
</div>
</div>
</div>

<form id="businessInfoForm">
<label for="profilePhotoInput" class="logo-upload-hero">
<div class="logo-avatar-ring">
<img src="" alt="" id="avatarPreview" style="display:none">
<span id="emailInitialBadge" class="email-initial-avatar">S</span>
<span class="logo-cam-badge"><i class="fa-solid fa-camera"></i></span>
</div>
<div style="flex:1;min-width:0">
<div style="font-size:.78rem;font-weight:800;color:#fff;display:flex;align-items:center;gap:4px">UPLOAD BRAND LOGO <span class="req-star">*</span></div>
</div>
<input type="file" id="profilePhotoInput" style="display:none" accept="image/*" onchange="uploadLogoToR2(event)">
</label>

<div class="form-grid">
<div class="form-group"><label class="shimmer-text">BRAND / STORE TITLE<span class="req-star">*</span></label><input type="text" class="form-control" id="brandName" placeholder="Your Store / Brand Title" required></div>
<div class="form-group"><label class="shimmer-text">BUSINESS EMAIL<span class="req-star">*</span></label><input type="email" class="form-control" id="businessEmail" placeholder="verified@email.com" oninput="updateEmailInitialAvatar(this.value)" required style="color:var(--gold-solid)!important"></div>
<div class="form-group"><label class="shimmer-text">FULL OWNER NAME<span class="req-star">*</span></label><input type="text" class="form-control" id="fullName" placeholder="Full Legal Name" required></div>
<div class="form-group"><label class="shimmer-text">WHATSAPP NUMBER<span class="req-star">*</span></label><input type="tel" class="form-control" id="whatsappNum" placeholder="01700000000" pattern="[0-9]*" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')" required></div>
<div class="form-group full-width"><label class="shimmer-text">BUSINESS DESCRIPTION<span class="req-star">*</span></label><textarea class="form-control" id="businessDesc" rows="3" maxlength="250" placeholder="Write complete details about your products, craft, and store..." required></textarea></div>
<div class="form-group"><label class="shimmer-text">EMERGENCY PHONE<span class="req-star">*</span></label><input type="tel" class="form-control" id="phoneNum" placeholder="01800000000" pattern="[0-9]*" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')" required></div>
<div class="form-group"><label class="shimmer-text">COUNTRY<span class="req-star">*</span></label><select class="form-select" id="countrySelect" required></select></div>
<div class="form-group full-width"><label class="shimmer-text">FULL SHOP / PICKUP ADDRESS<span class="req-star">*</span></label><input type="text" class="form-control" id="fullAddress" placeholder="House, Road, Area, City, Postal Code" required></div>
<div class="form-group"><label class="shimmer-text">VERIFICATION DOCUMENT<span class="req-star">*</span></label><select class="form-select" id="docTypeSelect" required><option value="NID">National ID (NID)</option><option value="BirthCert">Birth Certificate</option><option value="Passport">Passport</option></select></div>
<div class="form-group"><label class="shimmer-text">DOCUMENT NUMBER<span class="req-star">*</span></label><input type="text" class="form-control" id="docNumberInput" placeholder="Enter NID / ID Number" pattern="[0-9]*" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')" required></div>
<div class="form-group full-width"><label class="shimmer-text">TRADE LICENSE NUMBER<span class="req-star">*</span></label><input type="text" class="form-control" id="tradeLicenseInput" placeholder="Enter Trade License Number or N/A" required></div>
</div>
<div id="profileSaveStatus" class="status-msg"></div>
<button type="submit" id="saveInfoBtn" class="btn-gold" style="width:100%;margin-top:8px">SUBMIT PROFILE <i class="fa-solid fa-arrow-right"></i></button>
<button type="button" id="cancelEditBtn" class="btn-secondary" style="width:100%;margin-top:6px;display:none" onclick="cancelEditMode()">CANCEL</button>
</form>
</div>
</div>
</div>

<!-- VIEW 2: SHIPMENT -->
<div id="view-shipment" class="app-view">
<div class="info-card">
<div class="info-card-title"><span><i class="fa-solid fa-truck-ramp-box"></i> SHIPMENTS</span></div>
<div class="form-grid" style="margin-bottom:10px">
<div class="stat-card" style="min-height:auto;padding:14px"><h3 class="gold-title">PENDING</h3><span id="statPendingShipments" style="font-size:1rem;font-weight:800;color:#facc15">0</span></div>
<div class="stat-card" style="min-height:auto;padding:14px"><h3 class="gold-title">COMPLETED</h3><span id="statCompletedOrders" style="font-size:1rem;font-weight:800;color:#4ade80">0</span></div>
<div class="stat-card" style="grid-column:span 2;min-height:auto;padding:14px"><h3 class="gold-title">NET EARNINGS</h3><span id="statStoreEarnings" style="font-size:1.1rem;font-weight:800;color:var(--gold-solid)">$0.00</span></div>
</div>
<div class="table-responsive">
<table class="seller-table">
<thead><tr><th>ORDER ID</th><th>TITLE</th><th>QTY</th><th>ACTION</th><th>STATUS</th></tr></thead>
<tbody id="sellerOrdersTableBody"><tr><td colspan="5" style="text-align:center;padding:18px;color:var(--gray)">NO SHIPMENTS</td></tr></tbody>
</table>
</div>
</div>
</div>

<!-- VIEW 3: UPLOAD PRODUCT -->
<div id="view-upload" class="app-view">
<div class="step-progress-bar">
<div class="step-prog-item active" id="prog-ind-1"><div class="step-prog-circle">1</div><div class="step-prog-title">MODE</div></div>
<div class="step-prog-item" id="prog-ind-2"><div class="step-prog-circle">2</div><div class="step-prog-title">CATEGORY</div></div>
<div class="step-prog-item" id="prog-ind-3"><div class="step-prog-circle">3</div><div class="step-prog-title">MEDIA</div></div>
<div class="step-prog-item" id="prog-ind-4"><div class="step-prog-circle">4</div><div class="step-prog-title">PRICING</div></div>
<div class="step-prog-item" id="prog-ind-5"><div class="step-prog-circle">5</div><div class="step-prog-title">DETAILS</div></div>
</div>

<form id="masterUniversalForm" onsubmit="submitMasterForm(event)" style="width:100%">
<input type="hidden" id="editingProductId" value="">

<!-- STEP 1: MODE -->
<div class="step-section active-step" id="upload-step-1" style="width:100%">
<div class="info-card">
<div class="info-card-title"><span><i class="fa-solid fa-layer-group"></i> STEP 1: SELECT MODE</span><span id="uploadSlotCounter" style="font-size:.64rem;color:var(--gold-solid)">0 / 50 SLOTS</span></div>
<div class="mode-grid">
<div class="mode-box" data-mode="retail" onclick="selectUploadMode('retail',this)"><i class="fa-solid fa-store"></i><span>RETAIL</span></div>
<div class="mode-box" data-mode="wholesale" onclick="selectUploadMode('wholesale',this)"><i class="fa-solid fa-boxes-stacked"></i><span>WHOLESALE</span></div>
<div class="mode-box" data-mode="both" onclick="selectUploadMode('both',this)"><i class="fa-solid fa-circle-nodes"></i><span>BOTH</span></div>
</div>
</div>
</div>

<!-- STEP 2: CATEGORY -->
<div class="step-section" id="upload-step-2" style="display:none;width:100%">
<div class="info-card">
<div class="info-card-title"><span><i class="fa-solid fa-border-all"></i> STEP 2: SELECT CATEGORY</span></div>
<button type="button" class="btn-secondary" onclick="prevUploadStep(1)" style="margin-bottom:10px"><i class="fa-solid fa-arrow-left"></i> BACK</button>
<input type="hidden" id="selected-category-input" value="">
<div id="main-categories" class="category-grid">
<div class="cat-box" data-category-key="watches" onclick="pickFlatCategory(this,'watches')"><i class="fa-solid fa-clock"></i><span>WATCHES</span></div>
<div class="cat-box" data-category-key="jewelry" onclick="pickFlatCategory(this,'jewelry')"><i class="fa-solid fa-gem"></i><span>JEWELRY</span></div>
<div class="cat-box" data-category-key="bracelets" onclick="pickFlatCategory(this,'bracelets')"><i class="fa-solid fa-ring"></i><span>BRACELETS</span></div>
<div class="cat-box" data-category-key="clocks" onclick="pickFlatCategory(this,'clocks')"><i class="fa-solid fa-clock-rotate-left"></i><span>CLOCKS</span></div>
<div class="cat-box" data-category-key="lamps-lighting" onclick="pickFlatCategory(this,'lamps-lighting')"><i class="fa-solid fa-lightbulb"></i><span>LAMPS &amp; LIGHTING</span></div>
<div class="cat-box" data-category-key="wall-art-decor" onclick="pickFlatCategory(this,'wall-art-decor')"><i class="fa-solid fa-image"></i><span>WALL ART &amp; DECOR</span></div>
<div class="cat-box" data-category-key="luxury-gifts" onclick="pickFlatCategory(this,'luxury-gifts')"><i class="fa-solid fa-gift"></i><span>LUXURY GIFTS</span></div>
<div class="cat-box" data-category-key="bags" onclick="pickFlatCategory(this,'bags')"><i class="fa-solid fa-bag-shopping"></i><span>BAGS</span></div>
<div class="cat-box" data-category-key="footwear" onclick="pickFlatCategory(this,'footwear')"><i class="fa-solid fa-shoe-prints"></i><span>FOOTWEAR</span></div>
<div class="cat-box" data-category-key="cloth" onclick="pickFlatCategory(this,'cloth')"><i class="fa-solid fa-shirt"></i><span>CLOTH</span></div>
<div class="cat-box" data-category-key="eyewear" onclick="pickFlatCategory(this,'eyewear')"><i class="fa-solid fa-glasses"></i><span>EYEWEAR</span></div>
<div class="cat-box" data-category-key="accessories" onclick="pickFlatCategory(this,'accessories')"><i class="fa-solid fa-sparkles"></i><span>ACCESSORIES</span></div>
</div>
</div>
</div>

<!-- STEP 3: MEDIA & AUTOMATIC SKU -->
<div class="step-section" id="upload-step-3" style="display:none;width:100%">
<div class="info-card">
<div class="info-card-title">
<span><i class="fa-solid fa-images"></i> STEP 3: MEDIA &amp; SKU</span>
<span id="videoDurationCounter" style="font-size:.64rem;color:var(--gold-solid)">0.0S / 45S</span>
</div>
<button type="button" class="btn-secondary" onclick="prevUploadStep(2)" style="margin-bottom:10px"><i class="fa-solid fa-arrow-left"></i> BACK</button>
<div class="sku-auto-strip">
<div style="display:flex;align-items:center;justify-content:space-between">
<label style="font-size:.65rem;font-weight:800;color:var(--gold-solid)">AUTO PRODUCT SKU<span class="req-star">*</span></label>
<span id="variantSkuBadge" style="font-size:.6rem;color:#4ade80;font-weight:700">AUTO-GENERATED</span>
</div>
<input type="text" class="form-control" id="product_sku" maxlength="32" oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9\-_]/g,'');currentProductSKU=this.value;syncImageVariantSkus()" required style="text-transform:uppercase;font-weight:800;letter-spacing:.8px">
</div>

<div class="preview-container" id="image-preview"></div>
<div class="upload-box" onclick="document.getElementById('image-file-input').click()" style="margin-bottom:14px">
<i class="fa-solid fa-cloud-arrow-up"></i>
<p id="imgUploadText">UPLOAD IMAGES</p>
<input type="file" id="image-file-input" accept="image/*" multiple style="display:none" onchange="handleImageSelection(event)">
</div>

<div class="video-max-label">
<span><i class="fa-solid fa-video" style="color:var(--gold-solid)"></i> MAXIMUM 45 SECONDS</span>
</div>
<div class="preview-container" id="video-preview"></div>
<div class="upload-box" onclick="document.getElementById('video-file-input').click()" style="margin-bottom:10px">
<i class="fa-solid fa-film"></i>
<p id="vidUploadText">UPLOAD VIDEOS</p>
<input type="file" id="video-file-input" accept="video/*" multiple style="display:none" onchange="handleVideoSelection(event)">
</div>

<div style="margin-top:12px;text-align:right">
<button type="button" id="upload-next-btn-3" class="btn-gold" onclick="nextUploadStep(4)" disabled>NEXT <i class="fa-solid fa-arrow-right"></i></button>
</div>
</div>
</div>

<!-- STEP 4: PRICING -->
<div class="step-section" id="upload-step-4" style="display:none;width:100%">
<div class="info-card">
<div class="info-card-title"><span><i class="fa-solid fa-tag"></i> STEP 4: RETAIL &amp; WHOLESALE PRICING</span></div>
<button type="button" class="btn-secondary" onclick="prevUploadStep(3)" style="margin-bottom:10px"><i class="fa-solid fa-arrow-left"></i> BACK</button>
<div class="commission-notice">
<span><i class="fa-solid fa-circle-info" style="color:var(--gold-solid)"></i> AFFILIATE FEE: <strong style="color:var(--gold-solid)">15%</strong></span>
<span style="color:#4ade80;font-weight:700">WHOLESALE FEE: 7%</span>
</div>

<!-- RETAIL & SAMPLE PRICE (ALWAYS SYNCED TO WHOLESALE SAMPLE + FREE SHIPPING) -->
<div class="pricing-sub-box" id="retail-price-row">
<div class="pricing-sub-header">
<span><i class="fa-solid fa-store"></i> RETAIL &amp; SAMPLE PRICE</span>
<span class="free-shipping-pill"><i class="fa-solid fa-truck-fast"></i> FREE SHIPPING</span>
</div>
<div class="form-group full-width" style="margin-bottom:0">
<label>PRICE IN USD $<span class="req-star">*</span></label>
<input type="number" step="0.01" min="0" class="form-control" id="retail_min_price" placeholder="Enter price in USD" inputmode="decimal" oninput="syncAllPricingLive()">
<input type="hidden" id="retail_max_price" value="0">
<input type="hidden" id="retail_min_price_bdt" value="0">
<input type="hidden" id="retail_max_price_bdt" value="0">
</div>
<div class="net-preview-strip">
<span>Retail Net Payout:</span>
<span id="retailNetPreviewText">$0.00 • Auto ৳0</span>
</div>
</div>

<!-- WHOLESALE BULK TIERS -->
<div class="pricing-sub-box" id="wholesale-price-row" style="display:none">
<div class="pricing-sub-header">
<span><i class="fa-solid fa-boxes-stacked"></i> WHOLESALE BULK TIERS</span>
<span class="free-shipping-pill" id="wholesaleSampleMirrorBadge"><i class="fa-solid fa-truck-fast"></i> SAMPLE: $0.00 • FREE SHIPPING</span>
</div>
<div class="form-grid">
<div class="form-group">
<label>100+ QUANTITY<span class="req-star">*</span></label>
<input type="number" min="1" class="form-control" id="moq_units" placeholder="100" value="100" inputmode="numeric" oninput="syncAllPricingLive()">
</div>
<div class="form-group">
<label>100+ PRICE IN USD $<span class="req-star">*</span></label>
<input type="number" step="0.01" min="0" class="form-control" id="wholesale_min_price" placeholder="Enter price for 100+ pcs" inputmode="decimal" oninput="syncAllPricingLive()">
<input type="hidden" id="wholesale_min_price_bdt" value="0">
</div>
</div>
<div class="form-grid" style="margin-bottom:0">
<div class="form-group">
<label>300+ QUANTITY<span class="req-star">*</span></label>
<input type="number" min="1" class="form-control" id="wholesale_tier2_qty" placeholder="300" value="300" inputmode="numeric" oninput="syncAllPricingLive()">
</div>
<div class="form-group">
<label>300+ PRICE IN USD $<span class="req-star">*</span></label>
<input type="number" step="0.01" min="0" class="form-control" id="wholesale_max_price" placeholder="Enter price for 300+ pcs" inputmode="decimal" oninput="syncAllPricingLive()">
<input type="hidden" id="wholesale_max_price_bdt" value="0">
</div>
</div>
<div class="net-preview-strip">
<span>Wholesale Net Payout:</span>
<span id="wholesaleNetPreviewText">Sample: $0.00 (Free Shipping) | 100+: $0.00 | 300+: $0.00</span>
</div>
</div>

<div class="form-grid" style="margin-top:8px">
<div class="form-group">
<label>COUNTRY &amp; DISCOUNT %<span class="req-star">*</span></label>
<div class="flag-discount-group">
<select id="target_country" class="flag-country-select" aria-label="Target Country"></select>
<input type="number" min="0" max="100" class="form-control flag-discount-input" id="discount_rate" placeholder="Discount %" required inputmode="numeric">
</div>
</div>
<div class="form-group">
<label>AVAILABLE STOCK<span class="req-star">*</span></label>
<input type="number" min="1" class="form-control" id="stock_count" placeholder="Enter stock quantity" required inputmode="numeric">
</div>
</div>
<div style="margin-top:12px;text-align:right"><button type="button" class="btn-gold" onclick="nextUploadStep(5)">NEXT <i class="fa-solid fa-arrow-right"></i></button></div>
</div>
</div>

<!-- STEP 5: DETAILS -->
<div class="step-section" id="upload-step-5" style="display:none;width:100%">
<div class="info-card">
<div class="info-card-title"><span><i class="fa-solid fa-circle-info"></i> STEP 5: DETAILS</span></div>
<button type="button" class="btn-secondary" onclick="prevUploadStep(4)" style="margin-bottom:10px"><i class="fa-solid fa-arrow-left"></i> BACK</button>
<div class="form-group full-width" style="margin-bottom:10px">
<label>TITLE<span class="req-star">*</span></label>
<input type="text" class="form-control" id="product_title" maxlength="250" placeholder="Enter full product title" required>
</div>
<div class="form-group full-width" style="margin-bottom:10px">
<label>DESCRIPTION<span class="req-star">*</span></label>
<textarea class="form-control" id="product_description" rows="4" placeholder="Enter complete product specifications and details..." required></textarea>
</div>
<div class="form-group full-width" style="background:rgba(212,175,55,.03);padding:11px;border-radius:12px;margin-bottom:12px">
<label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="custom_size_note" checked style="width:16px;height:16px;accent-color:var(--gold-solid)"><span style="font-size:.7rem;color:#fff;font-weight:700">ENABLE CUSTOM SIZE &amp; NOTE FOR BUYERS</span></label>
</div>
<button type="submit" class="btn-gold" id="publishProductBtn" style="width:100%"><i class="fa-solid fa-check"></i> PUBLISH</button>
</div>
</div>
</form>
</div>

<!-- VIEW 4: PRODUCT LIST -->
<div id="view-list" class="app-view">
<div class="info-card">
<div class="info-card-title">
<span><i class="fa-solid fa-rectangle-list"></i> PRODUCT LIST (<span id="listCountPill">0</span>/50)</span>
</div>
<div class="table-responsive">
<table class="seller-table">
<thead><tr><th>#</th><th>PRODUCT</th><th>CATEGORY</th><th>PRICING ($ / AUTO ৳)</th><th>STOCK</th><th>ACTIONS</th></tr></thead>
<tbody id="desktopTableBody"><tr><td colspan="6" style="text-align:center;padding:18px;color:var(--gray)">LOADING PRODUCTS...</td></tr></tbody>
</table>
</div>
<div class="pagination-bar" id="productPaginationBar"></div>
</div>
</div>

<!-- VIEW 5: HOME DASHBOARD -->
<div id="view-dashboard" class="app-view">
<div style="text-align:center;margin-bottom:14px;width:100%;display:flex;justify-content:center">
<button type="button" class="qr-mini-btn" onclick="openMultiDeviceSyncModal()"><i class="fa-solid fa-qrcode"></i> QR</button>
</div>
<section class="stats-grid">
<div class="stat-card"><h3 class="gold-title">TOTAL REVENUE</h3><div class="value" id="statRevenueVal">$0.00</div><div class="graph-container"><canvas id="chartRevenue"></canvas></div></div>
<div class="stat-card"><h3 class="gold-title">NET BALANCE</h3><div class="value" id="statBalanceVal">$0.00</div><div class="graph-container"><canvas id="chartBalance"></canvas></div></div>
<div class="stat-card"><h3 class="gold-title">PRODUCTS</h3><div class="value" id="statProductsVal">0 / 50</div><div class="graph-container"><canvas id="chartProducts"></canvas></div></div>
<div class="stat-card"><h3 class="gold-title">ACTIVE SHIPMENTS</h3><div class="value" id="statOrdersVal">0</div><div class="graph-container"><canvas id="chartOrders"></canvas></div></div>
</section>
</div>
</div>

<!-- MODALS -->
<div id="deviceSyncModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:9999;justify-content:center;align-items:center;padding:12px">
<div style="background:#09090f;border:none;border-radius:18px;padding:20px 16px;width:100%;max-width:300px;text-align:center">
<h3 class="gold-title" style="font-size:.82rem;margin-bottom:10px">QR SYNC</h3>
<div id="qrcodeContainer" style="background:#fff;padding:10px;border-radius:10px;display:inline-block;margin-bottom:12px"></div>
<button type="button" onclick="closeMultiDeviceSyncModal()" class="btn-gold" style="width:100%">CLOSE</button>
</div>
</div>

<!-- NON-BLOCKING SLIM TOAST -->
<div id="slimToast" class="slim-toast"></div>

<!-- 5-ITEM CLEAN BOTTOM NAVIGATION -->
<nav class="seller-bottom-nav">
<button type="button" class="nav-item active" id="nav-btn-settings" onclick="switchTab('settings')"><i class="fa-solid fa-gear"></i><span>SETTINGS</span></button>
<button type="button" class="nav-item" id="nav-btn-shipment" onclick="switchTab('shipment')"><i class="fa-solid fa-truck-fast"></i><span>SHIPMENT</span></button>
<button type="button" class="nav-item" id="nav-btn-upload" onclick="switchTab('upload')"><i class="fa-solid fa-circle-plus"></i><span>UPLOAD</span></button>
<button type="button" class="nav-item" id="nav-btn-list" onclick="switchTab('list')"><i class="fa-solid fa-rectangle-list"></i><span>LIST</span></button>
<button type="button" class="nav-item" id="nav-btn-dashboard" onclick="switchTab('dashboard')"><i class="fa-solid fa-house"></i><span>HOME</span></button>
</nav>

<script>
const COUNTRY_DATA=[{c:'us',d:'+1',n:'United States'},{c:'af',d:'+93',n:'Afghanistan'},{c:'al',d:'+355',n:'Albania'},{c:'dz',d:'+213',n:'Algeria'},{c:'ad',d:'+376',n:'Andorra'},{c:'ao',d:'+244',n:'Angola'},{c:'ag',d:'+1',n:'Antigua and Barbuda'},{c:'ar',d:'+54',n:'Argentina'},{c:'am',d:'+374',n:'Armenia'},{c:'au',d:'+61',n:'Australia'},{c:'at',d:'+43',n:'Austria'},{c:'az',d:'+994',n:'Azerbaijan'},{c:'bs',d:'+1',n:'Bahamas'},{c:'bh',d:'+973',n:'Bahrain'},{c:'bd',d:'+880',n:'Bangladesh'},{c:'bb',d:'+1',n:'Barbados'},{c:'by',d:'+375',n:'Belarus'},{c:'be',d:'+32',n:'Belgium'},{c:'bz',d:'+501',n:'Belize'},{c:'bj',d:'+229',n:'Benin'},{c:'bt',d:'+975',n:'Bhutan'},{c:'bo',d:'+591',n:'Bolivia'},{c:'ba',d:'+387',n:'Bosnia and Herzegovina'},{c:'bw',d:'+267',n:'Botswana'},{c:'br',d:'+55',n:'Brazil'},{c:'bn',d:'+673',n:'Brunei'},{c:'bg',d:'+359',n:'Bulgaria'},{c:'bf',d:'+226',n:'Burkina Faso'},{c:'bi',d:'+257',n:'Burundi'},{c:'cv',d:'+238',n:'Cabo Verde'},{c:'kh',d:'+855',n:'Cambodia'},{c:'cm',d:'+237',n:'Cameroon'},{c:'ca',d:'+1',n:'Canada'},{c:'cf',d:'+236',n:'Central African Republic'},{c:'td',d:'+235',n:'Chad'},{c:'cl',d:'+56',n:'Chile'},{c:'cn',d:'+86',n:'China'},{c:'co',d:'+57',n:'Colombia'},{c:'km',d:'+269',n:'Comoros'},{c:'cg',d:'+242',n:'Congo'},{c:'cd',d:'+243',n:'Congo (DRC)'},{c:'cr',d:'+506',n:'Costa Rica'},{c:'ci',d:'+225',n:"Cote d'Ivoire"},{c:'hr',d:'+385',n:'Croatia'},{c:'cu',d:'+53',n:'Cuba'},{c:'cy',d:'+357',n:'Cyprus'},{c:'cz',d:'+420',n:'Czech Republic'},{c:'dk',d:'+45',n:'Denmark'},{c:'dj',d:'+253',n:'Djibouti'},{c:'dm',d:'+1',n:'Dominica'},{c:'do',d:'+1',n:'Dominican Republic'},{c:'ec',d:'+593',n:'Ecuador'},{c:'eg',d:'+20',n:'Egypt'},{c:'sv',d:'+503',n:'El Salvador'},{c:'gq',d:'+240',n:'Equatorial Guinea'},{c:'er',d:'+291',n:'Eritrea'},{c:'ee',d:'+372',n:'Estonia'},{c:'sz',d:'+268',n:'Eswatini'},{c:'et',d:'+251',n:'Ethiopia'},{c:'fj',d:'+679',n:'Fiji'},{c:'fi',d:'+358',n:'Finland'},{c:'fr',d:'+33',n:'France'},{c:'ga',d:'+241',n:'Gabon'},{c:'gm',d:'+220',n:'Gambia'},{c:'ge',d:'+995',n:'Georgia'},{c:'de',d:'+49',n:'Germany'},{c:'gh',d:'+233',n:'Ghana'},{c:'gr',d:'+30',n:'Greece'},{c:'gd',d:'+1',n:'Grenada'},{c:'gt',d:'+502',n:'Guatemala'},{c:'gn',d:'+224',n:'Guinea'},{c:'gw',d:'+245',n:'Guinea-Bissau'},{c:'gy',d:'+592',n:'Guyana'},{c:'ht',d:'+509',n:'Haiti'},{c:'hn',d:'+504',n:'Honduras'},{c:'hk',d:'+852',n:'Hong Kong'},{c:'hu',d:'+36',n:'Hungary'},{c:'is',d:'+354',n:'Iceland'},{c:'in',d:'+91',n:'India'},{c:'id',d:'+62',n:'Indonesia'},{c:'ir',d:'+98',n:'Iran'},{c:'iq',d:'+964',n:'Iraq'},{c:'ie',d:'+353',n:'Ireland'},{c:'il',d:'+972',n:'Israel'},{c:'it',d:'+39',n:'Italy'},{c:'jm',d:'+1',n:'Jamaica'},{c:'jp',d:'+81',n:'Japan'},{c:'jo',d:'+962',n:'Jordan'},{c:'kz',d:'+7',n:'Kazakhstan'},{c:'ke',d:'+254',n:'Kenya'},{c:'ki',d:'+686',n:'Kiribati'},{c:'kw',d:'+965',n:'Kuwait'},{c:'kg',d:'+996',n:'Kyrgyzstan'},{c:'la',d:'+856',n:'Laos'},{c:'lv',d:'+371',n:'Latvia'},{c:'lb',d:'+961',n:'Lebanon'},{c:'ls',d:'+266',n:'Lesotho'},{c:'lr',d:'+231',n:'Liberia'},{c:'ly',d:'+218',n:'Libya'},{c:'li',d:'+423',n:'Liechtenstein'},{c:'lt',d:'+370',n:'Lithuania'},{c:'lu',d:'+352',n:'Luxembourg'},{c:'mo',d:'+853',n:'Macao'},{c:'mg',d:'+261',n:'Madagascar'},{c:'mw',d:'+265',n:'Malawi'},{c:'my',d:'+60',n:'Malaysia'},{c:'mv',d:'+960',n:'Maldives'},{c:'ml',d:'+223',n:'Mali'},{c:'mt',d:'+356',n:'Malta'},{c:'mh',d:'+692',n:'Marshall Islands'},{c:'mr',d:'+222',n:'Mauritania'},{c:'mu',d:'+230',n:'Mauritius'},{c:'mx',d:'+52',n:'Mexico'},{c:'fm',d:'+691',n:'Micronesia'},{c:'md',d:'+373',n:'Moldova'},{c:'mc',d:'+377',n:'Monaco'},{c:'mn',d:'+976',n:'Mongolia'},{c:'me',d:'+382',n:'Montenegro'},{c:'ma',d:'+212',n:'Morocco'},{c:'mz',d:'+258',n:'Mozambique'},{c:'mm',d:'+95',n:'Myanmar'},{c:'na',d:'+264',n:'Namibia'},{c:'nr',d:'+674',n:'Nauru'},{c:'np',d:'+977',n:'Nepal'},{c:'nl',d:'+31',n:'Netherlands'},{c:'nz',d:'+64',n:'New Zealand'},{c:'ni',d:'+505',n:'Nicaragua'},{c:'ne',d:'+227',n:'Niger'},{c:'ng',d:'+234',n:'Nigeria'},{c:'kp',d:'+850',n:'North Korea'},{c:'mk',d:'+389',n:'North Macedonia'},{c:'no',d:'+47',n:'Norway'},{c:'om',d:'+968',n:'Oman'},{c:'pw',d:'+680',n:'Palau'},{c:'ps',d:'+970',n:'Palestine'},{c:'pa',d:'+507',n:'Panama'},{c:'pg',d:'+675',n:'Papua New Guinea'},{c:'py',d:'+595',n:'Paraguay'},{c:'pe',d:'+51',n:'Peru'},{c:'ph',d:'+63',n:'Philippines'},{c:'pl',d:'+48',n:'Poland'},{c:'pt',d:'+351',n:'Portugal'},{c:'pr',d:'+1',n:'Puerto Rico'},{c:'qa',d:'+974',n:'Qatar'},{c:'ro',d:'+40',n:'Romania'},{c:'ru',d:'+7',n:'Russia'},{c:'rw',d:'+250',n:'Rwanda'},{c:'kn',d:'+1',n:'Saint Kitts and Nevis'},{c:'lc',d:'+1',n:'Saint Lucia'},{c:'vc',d:'+1',n:'Saint Vincent'},{c:'ws',d:'+685',n:'Samoa'},{c:'sm',d:'+378',n:'San Marino'},{c:'st',d:'+239',n:'Sao Tome and Principe'},{c:'sa',d:'+966',n:'Saudi Arabia'},{c:'sn',d:'+221',n:'Senegal'},{c:'rs',d:'+381',n:'Serbia'},{c:'sc',d:'+248',n:'Seychelles'},{c:'sl',d:'+232',n:'Sierra Leone'},{c:'sg',d:'+65',n:'Singapore'},{c:'sk',d:'+421',n:'Slovakia'},{c:'si',d:'+386',n:'Slovenia'},{c:'sb',d:'+677',n:'Solomon Islands'},{c:'so',d:'+252',n:'Somalia'},{c:'za',d:'+27',n:'South Africa'},{c:'kr',d:'+82',n:'South Korea'},{c:'ss',d:'+211',n:'South Sudan'},{c:'es',d:'+34',n:'Spain'},{c:'lk',d:'+94',n:'Sri Lanka'},{c:'sd',d:'+249',n:'Sudan'},{c:'sr',d:'+597',n:'Suriname'},{c:'se',d:'+46',n:'Sweden'},{c:'ch',d:'+41',n:'Switzerland'},{c:'sy',d:'+963',n:'Syria'},{c:'tw',d:'+886',n:'Taiwan'},{c:'tj',d:'+992',n:'Tajikistan'},{c:'tz',d:'+255',n:'Tanzania'},{c:'th',d:'+66',n:'Thailand'},{c:'tl',d:'+670',n:'Timor-Leste'},{c:'tg',d:'+228',n:'Togo'},{c:'to',d:'+676',n:'Tonga'},{c:'tt',d:'+1',n:'Trinidad and Tobago'},{c:'tn',d:'+216',n:'Tunisia'},{c:'tr',d:'+90',n:'Turkey'},{c:'tm',d:'+993',n:'Turkmenistan'},{c:'tv',d:'+688',n:'Tuvalu'},{c:'ug',d:'+256',n:'Uganda'},{c:'ua',d:'+380',n:'Ukraine'},{c:'ae',d:'+971',n:'United Arab Emirates'},{c:'gb',d:'+44',n:'United Kingdom'},{c:'uy',d:'+598',n:'Uruguay'},{c:'uz',d:'+998',n:'Uzbekistan'},{c:'vu',d:'+678',n:'Vanuatu'},{c:'va',d:'+379',n:'Vatican City'},{c:'ve',d:'+58',n:'Venezuela'},{c:'vn',d:'+84',n:'Vietnam'},{c:'ye',d:'+967',n:'Yemen'},{c:'zm',d:'+260',n:'Zambia'},{c:'zw',d:'+263',n:'Zimbabwe'}];
const getFlag=cc=>(!cc||cc.length!==2)?'🌐':String.fromCodePoint(...cc.toUpperCase().split('').map(c=>127397+c.charCodeAt()));

function populateCountrySelects(){
  const dSel=document.getElementById('countryDialCode'),tSel=document.getElementById('target_country'),cSel=document.getElementById('countrySelect');
  if(dSel){
    const seen=new Set();let h='';
    COUNTRY_DATA.forEach(c=>{if(!seen.has(c.d)){seen.add(c.d);h+=`<option value="${c.d}"${c.c==='bd'?' selected':''}>${getFlag(c.c)} ${c.d}</option>`;}});
    dSel.innerHTML=h;
  }
  if(tSel){
    tSel.innerHTML=COUNTRY_DATA.map(c=>`<option value="${c.c}"${c.c==='bd'?' selected':''}>${getFlag(c.c)} ${c.n.toUpperCase()}</option>`).join('');
  }
  if(cSel){
    cSel.innerHTML=COUNTRY_DATA.map(c=>`<option value="${c.n}"${c.c==='bd'?' selected':''}>${c.n}</option>`).join('');
  }
}

const MAX_SELLER_PRODUCTS=50,ITEMS_PER_PAGE=20,RETAIL_COMMISSION_RATE=15,RETAIL_NET_MULTIPLIER=(100-RETAIL_COMMISSION_RATE)/100,WHOLESALE_COMMISSION_RATE=7,WHOLESALE_NET_MULTIPLIER=(100-WHOLESALE_COMMISSION_RATE)/100,BDT_AUTO_RATE=120,MAX_VIDEO_SECONDS=45;
let cachedSellerProducts=[],currentProductPage=1,approvalPollTimer=null;
const chartInstances={};
let currentUploadStep=1,selectedModeValue="retail",uploadedImageUrls=[],uploadedVideoItems=[],currentProductSKU="",variantsSkuList=[],generatedMagicCode='',temporarySellerEmail='',temporarySellerPhone='';
window.selectedCategoryValue="";
let compressedLogoData="";
let hasUploadedCustomLogo=false;
let currentApprovalStatus=(localStorage.getItem('rorraxy_seller_approval_status')||'pending').toLowerCase();
let autoDetectedCountryData={code:'bd',dialCode:'+880',name:'Bangladesh',flag:'🇧🇩'};

function getApiUrl(path){
  const origin=window.location.origin;
  if(!origin||origin==='null'||window.location.protocol==='blob:'||window.location.protocol==='file:')return `https://rorraxy.com${path}`;
  return `${origin}${path}`;
}

function getEmailInitialLetter(email){
  const clean=(email||temporarySellerEmail||localStorage.getItem('rorraxy_seller_email')||document.getElementById('businessEmail')?.value||document.getElementById('sellerEmail')?.value||'').trim();
  const match=clean.match(/[a-zA-Z0-9]/);
  return match?match[0].toUpperCase():'S';
}

function updateEmailInitialAvatar(email){
  const letter=getEmailInitialLetter(email);
  const formBadge=document.getElementById('emailInitialBadge');
  const formImg=document.getElementById('avatarPreview');
  if(formBadge){
    formBadge.innerText=letter;
    if(!hasUploadedCustomLogo||!compressedLogoData){
      formBadge.style.display='flex';
      if(formImg)formImg.style.display='none';
    }
  }
  const prevBadge=document.getElementById('prevLogoInitial');
  const prevImg=document.getElementById('prevLogo');
  if(prevBadge){
    prevBadge.innerText=letter;
    if(!hasUploadedCustomLogo||!compressedLogoData){
      prevBadge.style.display='flex';
      if(prevImg)prevImg.style.display='none';
    }
  }
}

function setLogoPreviewImage(url,emailFallback){
  const formBadge=document.getElementById('emailInitialBadge');
  const formImg=document.getElementById('avatarPreview');
  const prevBadge=document.getElementById('prevLogoInitial');
  const prevImg=document.getElementById('prevLogo');
  if(url&&url.startsWith('http')){
    compressedLogoData=url;
    hasUploadedCustomLogo=true;
    if(formImg){formImg.src=url;formImg.style.display='block';}
    if(formBadge)formBadge.style.display='none';
    if(prevImg){prevImg.src=url;prevImg.style.display='block';}
    if(prevBadge)prevBadge.style.display='none';
  }else{
    hasUploadedCustomLogo=false;
    compressedLogoData="";
    updateEmailInitialAvatar(emailFallback);
  }
}

function showCustomNotify(msg,ok=true,hot=false){
  const t=document.getElementById('slimToast');
  if(!t)return;
  t.style.borderColor=hot?'rgba(255,87,34,.85)':(ok?'rgba(74,222,128,.55)':'rgba(255,42,133,.65)');
  const iconHtml=hot?`<span style="font-size:1rem">🔥</span>`:`<i class="fa-solid ${ok?'fa-circle-check':'fa-circle-exclamation'}" style="color:${ok?'#4ade80':'#ff2a85'}"></i>`;
  t.innerHTML=`${iconHtml}<span>${msg}</span>`;
  t.classList.add('show');
  clearTimeout(window._slimToastTimer);
  window._slimToastTimer=setTimeout(()=>t.classList.remove('show'),2800);
}
function closeCustomNotify(){const t=document.getElementById('slimToast');if(t)t.classList.remove('show');}
function showPendingPopup(status='pending'){
  const banner=document.getElementById('pending24hBanner');
  if(banner)banner.style.display='block';
  if(status==='rejected')showCustomNotify('Application declined. Update valid documents and resubmit.',false);
}
function closePendingPopup(){}

const isAuthenticEmail=e=>{const b=['tempmail','10minutemail','throwaway','mailinator','yopmail','disposable'],p=e.split('@');return p.length===2&&!b.some(x=>p[1].includes(x));};
const isSellerVerifiedAndComplete=()=>localStorage.getItem('rorraxy_seller_verified')==='true'&&localStorage.getItem('rorraxy_seller_info_completed')==='true';
const isSellerApproved=()=>((localStorage.getItem('rorraxy_seller_approval_status')||currentApprovalStatus)||'pending').toLowerCase()==='approved';

/* REAL-TIME PRICING & BDT AUTO-CALCULATION SYNC */
function syncAllPricingLive(){
  const rUsd=Number(parseFloat(document.getElementById('retail_min_price').value)||0);
  const rBdt=Math.round(rUsd*BDT_AUTO_RATE);
  document.getElementById('retail_max_price').value=rUsd;
  document.getElementById('retail_min_price_bdt').value=rBdt;
  document.getElementById('retail_max_price_bdt').value=rBdt;

  // Retail price goes directly to Wholesale Sample Price with FREE SHIPPING badge
  const mirror=document.getElementById('wholesaleSampleMirrorBadge');
  if(mirror){
    mirror.innerHTML=`<i class="fa-solid fa-truck-fast"></i> SAMPLE: $${rUsd.toFixed(2)} • FREE SHIPPING`;
  }

  document.getElementById('retailNetPreviewText').innerText=`$${(rUsd*RETAIL_NET_MULTIPLIER).toFixed(2)} • Auto ৳${Math.round(rBdt*RETAIL_NET_MULTIPLIER).toLocaleString('en-US')}`;

  const q1=parseInt(document.getElementById('moq_units')?.value||100,10);
  const q2=parseInt(document.getElementById('wholesale_tier2_qty')?.value||300,10);
  const w1=Number(parseFloat(document.getElementById('wholesale_min_price').value)||0);
  const w2=Number(parseFloat(document.getElementById('wholesale_max_price').value)||0);

  const w1Bdt=Math.round(w1*BDT_AUTO_RATE);
  const w2Bdt=Math.round(w2*BDT_AUTO_RATE);
  const w1BdtEl=document.getElementById('wholesale_min_price_bdt');
  const w2BdtEl=document.getElementById('wholesale_max_price_bdt');
  if(w1BdtEl)w1BdtEl.value=w1Bdt;
  if(w2BdtEl)w2BdtEl.value=w2Bdt;

  document.getElementById('wholesaleNetPreviewText').innerText=`Sample: $${rUsd.toFixed(2)} (Free Shipping) | ${q1}+: $${(w1*WHOLESALE_NET_MULTIPLIER).toFixed(2)} (৳${Math.round(w1Bdt*WHOLESALE_NET_MULTIPLIER)}) | ${q2}+: $${(w2*WHOLESALE_NET_MULTIPLIER).toFixed(2)} (৳${Math.round(w2Bdt*WHOLESALE_NET_MULTIPLIER)})`;
}

function populateEditFormFields(d){
  if(!d)return;
  const resolvedEmail=(d.email||temporarySellerEmail||localStorage.getItem('rorraxy_seller_email')||'').trim().toLowerCase();
  if(d.logo_url&&d.logo_url.startsWith('http')){
    setLogoPreviewImage(d.logo_url,resolvedEmail);
  }else{
    setLogoPreviewImage('',resolvedEmail);
  }
  if(d.brand_name)document.getElementById('brandName').value=d.brand_name;
  if(resolvedEmail)document.getElementById('businessEmail').value=resolvedEmail;
  if(d.full_name)document.getElementById('fullName').value=d.full_name;
  const rawVerifiedPhone=(temporarySellerPhone||localStorage.getItem('rorraxy_seller_phone')||'').replace(/[^0-9]/g,'');
  const resolvedWa=(d.whatsapp||rawVerifiedPhone||'').replace(/[^0-9]/g,'');
  if(resolvedWa)document.getElementById('whatsappNum').value=resolvedWa;
  if(d.business_desc)document.getElementById('businessDesc').value=d.business_desc;
  const resolvedEmerg=(d.emergency_phone||d.mobile_number||rawVerifiedPhone||'').replace(/[^0-9]/g,'');
  if(resolvedEmerg)document.getElementById('phoneNum').value=resolvedEmerg;
  if(d.country)document.getElementById('countrySelect').value=d.country;
  if(d.full_address)document.getElementById('fullAddress').value=d.full_address;
  if(d.doc_type)document.getElementById('docTypeSelect').value=d.doc_type;
  if(d.doc_number)document.getElementById('docNumberInput').value=d.doc_number;
  if(d.trade_license)document.getElementById('tradeLicenseInput').value=d.trade_license;
}

async function syncSellerApprovalStatus(autoRedirect=false,showFeedback=false){
  const savedEmail=(localStorage.getItem('rorraxy_seller_email')||temporarySellerEmail||'').trim().toLowerCase(),savedSellerId=(localStorage.getItem('seller_id')||'').trim();
  if(!savedEmail&&!savedSellerId)return currentApprovalStatus;
  try{
    const q=savedEmail?`email=${encodeURIComponent(savedEmail)}`:`seller_id=${encodeURIComponent(savedSellerId)}`;
    const res=await fetch(getApiUrl(`/api/seller?${q}&t=${Date.now()}`),{cache:'no-store'});
    if(!res.ok)return currentApprovalStatus;
    const result=await res.json();
    const records=Array.isArray(result.data)?result.data:(Array.isArray(result.sellers)?result.sellers:(Array.isArray(result)?result:[]));
    const matched=records.find(r=>(savedEmail&&(r.email||'').trim().toLowerCase()===savedEmail)||(savedSellerId&&(r.seller_id||'').trim()===savedSellerId))||records[0];
    if(matched){
      const liveStatus=(matched.admin_approval_status||matched.status||'pending').trim().toLowerCase();
      if(matched.seller_id)localStorage.setItem('seller_id',matched.seller_id);
      if(matched.email)localStorage.setItem('rorraxy_seller_email',matched.email.trim().toLowerCase());
      if(matched.mobile_number)localStorage.setItem('rorraxy_seller_phone',matched.mobile_number);
      const hasCompleteProfile=Boolean(matched.brand_name&&matched.full_name);
      if(hasCompleteProfile){
        localStorage.setItem('rorraxy_seller_info_completed','true');
        localStorage.setItem('rorraxy_seller_profile_cache',JSON.stringify(matched));
        populateEditFormFields(matched);
      }
      localStorage.setItem('rorraxy_seller_approval_status',liveStatus);
      currentApprovalStatus=liveStatus;
      if(document.getElementById('profilePreviewSection').style.display!=='none')updateApprovalBadgeUI(liveStatus);
      const banner=document.getElementById('pending24hBanner');
      if(banner)banner.style.display=liveStatus==='approved'?'none':'block';
      if(liveStatus==='approved'){
        stopApprovalPolling();
        if(autoRedirect){
          if(showFeedback)showCustomNotify("Account APPROVED by Admin!",true);
          if(typeof confetti==='function')confetti({particleCount:120,spread:75,origin:{y:.6}});
          activateTabDirectly('dashboard');
        }
      }
      return liveStatus;
    }
  }catch(e){}
  return currentApprovalStatus;
}

function startApprovalPolling(){stopApprovalPolling();if(!isSellerVerifiedAndComplete()||isSellerApproved())return;approvalPollTimer=setInterval(async()=>{if(isSellerApproved()){stopApprovalPolling();return;}await syncSellerApprovalStatus(true,false);},8000);}
function stopApprovalPolling(){if(approvalPollTimer){clearInterval(approvalPollTimer);approvalPollTimer=null;}}

async function autoDetectCountryCode(){try{const res=await fetch('https://ipapi.co/json/').catch(()=>null);if(res&&res.ok){const d=await res.json(),dc=d.country_calling_code||"+880",cc=(d.country_code||"BD").toLowerCase(),cn=d.country_name||"Bangladesh";autoDetectedCountryData={code:cc,dialCode:dc,name:cn,flag:getFlag(cc)};const sel=document.getElementById('countryDialCode');if(sel)for(let o of sel.options)if(o.value===dc){sel.value=dc;break;}const cSel=document.getElementById('countrySelect');if(cSel)for(let o of cSel.options)if(o.value.toLowerCase()===cn.toLowerCase()){cSel.value=o.value;break;}applyAutoTargetCountry();}}catch(e){}}
function applyAutoTargetCountry(){const t=document.getElementById('target_country');if(!t||!autoDetectedCountryData.code)return;for(let o of t.options)if(o.value.toLowerCase()===autoDetectedCountryData.code.toLowerCase()){t.value=o.value;break;}}

function activateTabDirectly(tabName){
  document.querySelectorAll('.app-view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.seller-bottom-nav .nav-item').forEach(n=>n.classList.remove('active'));
  const v=document.getElementById('view-'+tabName),n=document.getElementById('nav-btn-'+tabName);
  if(v)v.classList.add('active');if(n)n.classList.add('active');
  const titles={settings:'SETTINGS INFO',shipment:'SHIPMENTS',upload:document.getElementById('editingProductId').value!==""?'EDIT PRODUCT':'UPLOAD PRODUCT',list:'PRODUCT LIST',dashboard:'HOME DASHBOARD'};
  document.getElementById('mainPortalTitle').innerText=titles[tabName]||'SELLER PORTAL';
  if(tabName==='dashboard')renderDashboardCharts();
  else if(tabName==='list')loadProductsIntoTable();
  else if(tabName==='upload'){
    if(document.getElementById('editingProductId').value==="")resetUploadForm();
    ensureAutoSKU();
    updateUploadStepUI(currentUploadStep||1);
  }
  window.scrollTo({top:0,behavior:'smooth'});
}

async function switchTab(tabName){
  if(tabName!=='settings'&&!isSellerVerifiedAndComplete()){showCustomNotify("Complete verification and profile first.",false);activateTabDirectly('settings');return;}
  if(tabName!=='settings'&&!isSellerApproved()){const s=await syncSellerApprovalStatus(false,false);if(s!=='approved'){showPendingPopup(s);activateTabDirectly('settings');return;}}
  activateTabDirectly(tabName);
}

async function loadProductsIntoTable(){
  const sellerId=localStorage.getItem('seller_id')||localStorage.getItem('rorraxy_seller_email')||"",tbody=document.getElementById('desktopTableBody');
  tbody.innerHTML=`<tr><td colspan="6" style="text-align:center;padding:18px;color:var(--gray)">LOADING PRODUCTS...</td></tr>`;
  try{
    const res=await fetch(getApiUrl(`/api/products?seller_id=${encodeURIComponent(sellerId)}&t=${Date.now()}`),{cache:'no-store'});
    const result=await res.json();
    cachedSellerProducts=(result.success?(result.data||[]):[]).slice(0,MAX_SELLER_PRODUCTS);
    const cnt=`${cachedSellerProducts.length} / ${MAX_SELLER_PRODUCTS}`;
    document.getElementById('statProductsVal').innerText=cnt;
    document.getElementById('listCountPill').innerText=cachedSellerProducts.length;
    document.getElementById('uploadSlotCounter').innerText=`${cnt} SLOTS`;
    if(cachedSellerProducts.length===0){tbody.innerHTML=`<tr><td colspan="6" style="text-align:center;padding:18px;color:var(--gray)">NO PRODUCTS YET</td></tr>`;document.getElementById('productPaginationBar').innerHTML='';return;}
    renderProductPage(currentProductPage);
  }catch(e){tbody.innerHTML=`<tr><td colspan="6" style="text-align:center;padding:18px;color:#ff4d4d">LOAD FAILED</td></tr>`;}
}

function renderProductPage(page){
  const totalPages=Math.max(1,Math.ceil(cachedSellerProducts.length/ITEMS_PER_PAGE));
  currentProductPage=Math.min(Math.max(1,page),totalPages);
  const start=(currentProductPage-1)*ITEMS_PER_PAGE,items=cachedSellerProducts.slice(start,start+ITEMS_PER_PAGE);
  document.getElementById('desktopTableBody').innerHTML=items.map((p,i)=>{
    const serial=start+i+1,safeId=p.id||p.product_code||p.sku,skuText=p.sku||p.product_code||'N/A';
    const rUsd=Number(parseFloat(p.retail_min_price??p.price??0)||0);
    const rBdt=Math.round(parseFloat(p.retail_min_price_bdt??p.price_bdt??(rUsd*BDT_AUTO_RATE))||0);
    const netUsd=(rUsd*RETAIL_NET_MULTIPLIER).toFixed(2);
    const q1=p.moq||100,q2=p.wholesale_tier2_qty||300;
    const w1=Number(parseFloat(p.wholesale_min_price||0)).toFixed(2),w2=Number(parseFloat(p.wholesale_max_price||0)).toFixed(2);
    const flag=getFlag(p.target_country||'bd');
    const isWholesaleMode=(p.upload_mode==='wholesale'||p.upload_mode==='both');
    return `<tr><td style="color:var(--gold-solid);font-weight:800">${serial}</td><td><div style="display:flex;align-items:center;gap:8px"><img src="${p.image_url||'https://placehold.co/38x38/000/d4af37?text=PRD'}" class="prod-thumb" alt="prd"><div><strong>${p.title}</strong><div style="font-size:.58rem;color:var(--gold-solid);font-weight:700">SKU: ${skuText} • ${flag} ${p.discount_rate||0}% OFF</div></div></div></td><td>${(p.category||'').toUpperCase().replace(/-/g,' ')}</td><td><div style="font-weight:700">Retail: $${rUsd.toFixed(2)} <span style="color:var(--gold-solid)">• Auto ৳${rBdt.toLocaleString('en-US')}</span></div><div style="font-size:.58rem;color:#4ade80">Net: $${netUsd}</div>${isWholesaleMode?`<div style="font-size:.58rem;color:#fcf6ba">W: Sample $${rUsd.toFixed(2)} (Free Shipping) | ${q1}+: $${w1} | ${q2}+: $${w2}</div>`:''}</td><td>${p.stock}</td><td><button onclick="editProduct('${safeId}')" style="background:rgba(212,175,55,.14);border:none;color:var(--gold-solid);padding:5px 9px;border-radius:7px;cursor:pointer;margin-right:4px"><i class="fa-solid fa-pen"></i></button><button onclick="deleteProduct('${safeId}')" style="background:rgba(255,42,133,.14);border:none;color:var(--pink);padding:5px 9px;border-radius:7px;cursor:pointer"><i class="fa-solid fa-trash"></i></button></td></tr>`;
  }).join('');
  const pagBar=document.getElementById('productPaginationBar');
  pagBar.innerHTML=totalPages<=1?'':Array.from({length:totalPages},(_,i)=>`<button type="button" class="page-btn ${i+1===currentProductPage?'active':''}" onclick="renderProductPage(${i+1})">${i+1}</button>`).join('');
}

function pickFlatCategory(el,key){
  window.selectedCategoryValue=key;
  syncFlatCategorySelection(key);
  ensureAutoSKU();
  setTimeout(()=>nextUploadStep(3),140);
}

function syncFlatCategorySelection(key){
  const k=(key||'').toLowerCase().trim(),inp=document.getElementById('selected-category-input');
  if(inp)inp.value=k;
  document.querySelectorAll('#main-categories .cat-box').forEach(b=>b.classList.toggle('clicked',Boolean(k)&&(b.dataset.categoryKey||'').toLowerCase()===k));
}

function openMultiDeviceSyncModal(){
  document.getElementById('deviceSyncModal').style.display='flex';
  const d=document.getElementById('qrcodeContainer');d.innerHTML='';
  new QRCode(d,{text:window.location.origin+"/seller/index.html?sync_token=rorraxy_"+Math.random().toString(36).substring(2)+Date.now().toString(36),width:130,height:130,colorDark:"#000",colorLight:"#fff",correctLevel:QRCode.CorrectLevel.H});
}
function closeMultiDeviceSyncModal(){document.getElementById('deviceSyncModal').style.display='none';}

function updateUploadStepUI(step){
  currentUploadStep=step;
  document.querySelectorAll('#view-upload .step-section').forEach(s=>s.style.display='none');
  document.getElementById(`upload-step-${step}`).style.display='block';
  for(let i=1;i<=5;i++){
    const el=document.getElementById(`prog-ind-${i}`);
    el.className=i<step?'step-prog-item completed':(i===step?'step-prog-item active':'step-prog-item');
  }
  if(step===3){ensureAutoSKU();updateVideoCounterUI();checkMediaButtonState();}
  if(step===4){
    const showW=selectedModeValue==='wholesale'||selectedModeValue==='both';
    document.getElementById('wholesale-price-row').style.display=showW?'block':'none';
    syncAllPricingLive();
  }
  window.scrollTo({top:0,behavior:'smooth'});
}

function nextUploadStep(t){
  if(!document.getElementById('editingProductId').value&&cachedSellerProducts.length>=MAX_SELLER_PRODUCTS){showCustomNotify(`Max ${MAX_SELLER_PRODUCTS} products limit reached.`,false);return;}
  if(t===2&&!selectedModeValue){showCustomNotify("Select upload mode.",false);return;}
  if(t===3&&!window.selectedCategoryValue){showCustomNotify("Select category.",false);return;}
  if(t===4){
    if(uploadedImageUrls.length===0){showCustomNotify("Please upload at least one image.",false);return;}
    if(uploadedVideoItems.length===0){showCustomNotify("Please upload at least one video.",false);return;}
    if(getTotalVideoSeconds()>MAX_VIDEO_SECONDS){showCustomNotify(`Maximum ${MAX_VIDEO_SECONDS} seconds video allowed.`,false,true);return;}
  }
  if(t===5){
    const rUsd=parseFloat(document.getElementById('retail_min_price').value)||0;
    if(rUsd<=0){showCustomNotify("Enter valid Retail / Sample USD price.",false);return;}
    if(selectedModeValue==='wholesale'||selectedModeValue==='both'){
      const w1=parseFloat(document.getElementById('wholesale_min_price').value)||0;
      const w2=parseFloat(document.getElementById('wholesale_max_price').value)||0;
      if(w1<=0||w2<=0){showCustomNotify("Enter both 100+ and 300+ Wholesale prices.",false);return;}
    }
  }
  updateUploadStepUI(t);
}
function prevUploadStep(t){updateUploadStepUI(t);}

function selectUploadMode(mode,el){
  document.querySelectorAll('.mode-box').forEach(b=>b.classList.remove('clicked'));
  if(el)el.classList.add('clicked');
  selectedModeValue=mode;
  document.getElementById('retail-price-row').style.display='block';
  const showW=mode==='wholesale'||mode==='both';
  document.getElementById('wholesale-price-row').style.display=showW?'block':'none';
  ensureAutoSKU();
  setTimeout(()=>nextUploadStep(2),140);
}

function generateSKU(){
  const b=(localStorage.getItem('seller_id')||'ROR').replace(/[^a-z0-9]/gi,'').substring(0,3).toUpperCase()||'ROR';
  const randPart=Math.random().toString(36).substring(2,6).toUpperCase();
  const timePart=Date.now().toString(36).slice(-3).toUpperCase();
  const sku=`${b}-${randPart}${timePart}`;
  const el=document.getElementById('product_sku');
  if(el)el.value=sku;
  currentProductSKU=sku;
  syncImageVariantSkus();
  return sku;
}

function ensureAutoSKU(){
  const el=document.getElementById('product_sku');
  const existing=(el?.value||currentProductSKU||'').trim().toUpperCase();
  if(existing.length>=3){
    currentProductSKU=existing;
    if(el)el.value=existing;
    syncImageVariantSkus();
    return existing;
  }
  return generateSKU();
}

function syncImageVariantSkus(){
  const base=(currentProductSKU||document.getElementById('product_sku')?.value||'ROR-AUTO').trim().toUpperCase();
  variantsSkuList=uploadedImageUrls.map((url,idx)=>({
    index:idx+1,
    sku:`${base}-${String(idx+1).padStart(2,'0')}`,
    image_url:url
  }));
  const badge=document.getElementById('variantSkuBadge');
  if(badge){
    badge.innerText=variantsSkuList.length>0?`${variantsSkuList.length} AUTO IMAGE SKU${variantsSkuList.length>1?'S':''}`:'AUTO-GENERATED';
  }
}

const buildR2Folder=()=>`products/${localStorage.getItem('seller_id')||'unknown'}/${(ensureAutoSKU()||'misc').replace(/[^A-Z0-9\-_]/gi,'')}`;

function compressImageToMinimumWebP(file,maxW=280,maxH=280,targetMaxKB=28){
  return new Promise(res=>{
    const objUrl=URL.createObjectURL(file);
    const img=new Image();
    img.onload=async()=>{
      let w=img.width,h=img.height;
      if(w>h&&w>maxW){h=Math.round(h*maxW/w);w=maxW;}
      else if(h>=w&&h>maxH){w=Math.round(w*maxH/h);h=maxH;}
      const c=document.createElement('canvas');
      c.width=Math.max(1,w);
      c.height=Math.max(1,h);
      const ctx=c.getContext('2d');
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(objUrl);

      const toWebpBlob=q=>new Promise(r=>c.toBlob(b=>r(b),'image/webp',q));
      let quality=0.72;
      let blob=await toWebpBlob(quality);

      while(blob&&blob.size>targetMaxKB*1024&&quality>0.32){
        quality=Number((quality-0.1).toFixed(2));
        blob=await toWebpBlob(quality);
      }
      res(blob||file);
    };
    img.onerror=()=>{URL.revokeObjectURL(objUrl);res(file);};
    img.src=objUrl;
  });
}

function compressImageToWebP(file,maxW=960,maxH=960,q=.76){
  return new Promise(res=>{
    const objUrl=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>{
      let w=img.width,h=img.height;
      if(w>h&&w>maxW){h=Math.round(h*maxW/w);w=maxW;}
      else if(h>=w&&h>maxH){w=Math.round(w*maxH/h);h=maxH;}
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      URL.revokeObjectURL(objUrl);
      c.toBlob(b=>res(b||file),'image/webp',q);
    };
    img.onerror=()=>{URL.revokeObjectURL(objUrl);res(file);};
    img.src=objUrl;
  });
}

function getVideoDurationSeconds(file){
  return new Promise(res=>{
    const v=document.createElement('video');
    v.preload='metadata';
    const objUrl=URL.createObjectURL(file);
    v.onloadedmetadata=()=>{
      const dur=Number.isFinite(v.duration)?v.duration:0;
      URL.revokeObjectURL(objUrl);
      res(dur);
    };
    v.onerror=()=>{URL.revokeObjectURL(objUrl);res(0);};
    v.src=objUrl;
  });
}

function optimizeVideoToWebM(file,durationSec){
  return new Promise(async res=>{
    try{
      if(file.type==='video/webm'&&file.size<=14*1024*1024){res(file);return;}
      if(typeof MediaRecorder==='undefined'){res(file);return;}
      const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ?'video/webm;codecs=vp9'
        :(MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
          ?'video/webm;codecs=vp8'
          :(MediaRecorder.isTypeSupported('video/webm')?'video/webm':''));
      if(!mime){res(file);return;}
      if(file.size<=8*1024*1024){res(file);return;}

      const videoEl=document.createElement('video');
      videoEl.muted=true;
      videoEl.playsInline=true;
      const objUrl=URL.createObjectURL(file);
      videoEl.src=objUrl;
      await new Promise(r=>{videoEl.onloadedmetadata=r;videoEl.onerror=r;});

      const scale=Math.min(1,720/Math.max(videoEl.videoWidth||720,videoEl.videoHeight||720));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(2,Math.round((videoEl.videoWidth||640)*scale));
      canvas.height=Math.max(2,Math.round((videoEl.videoHeight||360)*scale));
      const ctx=canvas.getContext('2d');

      const stream=canvas.captureStream(24);
      const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:950000});
      const chunks=[];
      recorder.ondataavailable=e=>{if(e.data&&e.data.size>0)chunks.push(e.data);};

      let stopped=false;
      const finish=()=>{
        if(stopped)return;
        stopped=true;
        URL.revokeObjectURL(objUrl);
        const blob=new Blob(chunks,{type:'video/webm'});
        res(blob.size>1024?blob:file);
      };

      recorder.onstop=finish;
      videoEl.onended=()=>{if(recorder.state!=='inactive')recorder.stop();};

      recorder.start(250);
      await videoEl.play().catch(()=>finish());

      const drawFrame=()=>{
        if(stopped||videoEl.paused||videoEl.ended)return;
        ctx.drawImage(videoEl,0,0,canvas.width,canvas.height);
        requestAnimationFrame(drawFrame);
      };
      drawFrame();

      setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop();},Math.min((durationSec+2)*1000,47000));
    }catch(e){
      res(file);
    }
  });
}

function getTotalVideoSeconds(){
  return uploadedVideoItems.reduce((sum,item)=>sum+(parseFloat(item.duration)||0),0);
}

function updateVideoCounterUI(){
  const total=getTotalVideoSeconds();
  const el=document.getElementById('videoDurationCounter');
  if(el){
    el.innerText=`${total.toFixed(1)}S / ${MAX_VIDEO_SECONDS}S`;
    el.style.color=total>MAX_VIDEO_SECONDS?'#ff4d4d':'var(--gold-solid)';
  }
}

async function uploadLogoToR2(ev){
  const f=ev.target.files[0];if(!f)return;
  const ring=document.querySelector('#businessInfoForm .logo-avatar-ring');
  if(ring)ring.style.opacity='.55';
  try{
    const webpBlob=await compressImageToMinimumWebP(f,280,280,25);
    const kbSize=Math.max(1,Math.round(webpBlob.size/1024));
    const cleanWebpName=(f.name||'brand-logo').replace(/\.[^/.]+$/,'')+'.webp';
    const res=await fetch(getApiUrl(`/api/upload?type=image&folder=${encodeURIComponent('logos/'+(localStorage.getItem('seller_id')||'unknown'))}`),{
      method:'POST',
      headers:{'Content-Type':'image/webp','X-File-Name':cleanWebpName},
      body:webpBlob
    });
    const d=await res.json();
    if(d.success&&d.url){
      setLogoPreviewImage(d.url);
      showCustomNotify(`Logo uploaded in WebP (${kbSize} KB).`,true);
    }else{
      showCustomNotify(d.error||"Logo upload failed.",false);
    }
  }catch(e){
    showCustomNotify("Logo upload error.",false);
  }finally{
    if(ring)ring.style.opacity='1';
    ev.target.value='';
  }
}

window.handleImageSelection=async function(ev){
  const files=Array.from(ev.target.files||[]);
  if(!files.length)return;
  ensureAutoSKU();
  const pc=document.getElementById('image-preview'),lbl=document.getElementById('imgUploadText');
  lbl.innerText="UPLOADING IMAGES...";
  const folder=buildR2Folder();
  await Promise.all(files.map(async f=>{
    const card=document.createElement('div');
    card.className='preview-card uploading';
    card.innerHTML=`<img src="${URL.createObjectURL(f)}">`;
    pc.appendChild(card);
    try{
      const blob=await compressImageToWebP(f,960,960,.76);
      const cleanName=(f.name||'img').replace(/\.[^/.]+$/,'')+'.webp';
      const res=await fetch(getApiUrl(`/api/upload?type=image&folder=${encodeURIComponent(folder)}`),{
        method:'POST',
        headers:{'Content-Type':'image/webp','X-File-Name':cleanName},
        body:blob
      });
      const d=await res.json();
      if(d.success&&d.url){
        uploadedImageUrls.push(d.url);
        syncImageVariantSkus();
        const imgSku=variantsSkuList[uploadedImageUrls.length-1]?.sku||currentProductSKU;
        card.className='preview-card';
        card.innerHTML=`<img src="${d.url}"><span class="preview-dur-badge">${imgSku}</span><button type="button" class="preview-del-btn" onclick="this.parentElement.remove();uploadedImageUrls=uploadedImageUrls.filter(u=>u!=='${d.url}');syncImageVariantSkus();checkMediaButtonState()"><i class="fa-solid fa-xmark"></i></button>`;
        checkMediaButtonState();
      }else{
        card.remove();
        showCustomNotify(d.error||"Image upload failed.",false);
      }
    }catch(e){
      card.remove();
      showCustomNotify("Image upload error.",false);
    }
  }));
  ev.target.value='';
  lbl.innerText="UPLOAD IMAGES";
  checkMediaButtonState();
};

window.handleVideoSelection=async function(ev){
  const files=Array.from(ev.target.files||[]);
  if(!files.length)return;
  ensureAutoSKU();

  const pc=document.getElementById('video-preview');
  const lbl=document.getElementById('vidUploadText');
  const folder=buildR2Folder();

  for(let f of files){
    const dur=await getVideoDurationSeconds(f);
    const currentTotal=getTotalVideoSeconds();

    if(dur>MAX_VIDEO_SECONDS||(currentTotal+dur)>MAX_VIDEO_SECONDS){
      showCustomNotify(`Maximum 45 seconds allowed (${(currentTotal+dur).toFixed(1)}s).`,false,true);
      updateUploadStepUI(3);
      break;
    }

    lbl.innerText="UPLOADING VIDEO...";
    const card=document.createElement('div');
    card.className='preview-card video-card uploading';
    card.innerHTML=`<video src="${URL.createObjectURL(f)}" muted></video>`;
    pc.appendChild(card);

    try{
      const webmBlob=await optimizeVideoToWebM(f,dur);
      const cleanName=(f.name||'video').replace(/\.[^/.]+$/,'')+'.webm';
      const res=await fetch(getApiUrl(`/api/upload?type=video&folder=${encodeURIComponent(folder)}`),{
        method:'POST',
        headers:{'Content-Type':'video/webm','X-File-Name':cleanName},
        body:webmBlob
      });
      const d=await res.json();
      if(d.success&&d.url){
        uploadedVideoItems.push({url:d.url,duration:Number(dur.toFixed(1))});
        card.className='preview-card video-card';
        card.innerHTML=`<video src="${d.url}" controls playsinline></video><span class="preview-dur-badge">${dur.toFixed(1)}s</span><button type="button" class="preview-del-btn" onclick="this.parentElement.remove();removeUploadedVideo('${d.url}')"><i class="fa-solid fa-xmark"></i></button>`;
        updateVideoCounterUI();
        checkMediaButtonState();
        showCustomNotify(`Video uploaded (${dur.toFixed(1)}s).`,true);
      }else{
        card.remove();
        showCustomNotify(d.error||"Video upload failed.",false,true);
      }
    }catch(e){
      card.remove();
      showCustomNotify("Video upload error.",false,true);
    }
  }
  ev.target.value='';
  lbl.innerText="UPLOAD VIDEOS";
  checkMediaButtonState();
};

function removeUploadedVideo(url){
  uploadedVideoItems=uploadedVideoItems.filter(v=>v.url!==url);
  updateVideoCounterUI();
  checkMediaButtonState();
}

function checkMediaButtonState(){
  const b=document.getElementById('upload-next-btn-3');
  if(!b)return;
  const totalSec=getTotalVideoSeconds();
  b.disabled=(uploadedImageUrls.length===0||uploadedVideoItems.length===0||totalSec>MAX_VIDEO_SECONDS);
}

function resetUploadForm(){
  ['editingProductId','product_title','product_description','retail_min_price','retail_max_price','retail_min_price_bdt','retail_max_price_bdt','wholesale_min_price','wholesale_max_price','wholesale_min_price_bdt','wholesale_max_price_bdt','discount_rate','stock_count'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  document.getElementById('moq_units').value='100';
  document.getElementById('wholesale_tier2_qty').value='300';
  document.getElementById('custom_size_note').checked=true;
  currentProductSKU='';
  variantsSkuList=[];
  generateSKU();
  applyAutoTargetCountry();
  uploadedImageUrls=[];
  uploadedVideoItems=[];
  updateVideoCounterUI();
  document.getElementById('image-preview').innerHTML='';
  document.getElementById('video-preview').innerHTML='';
  window.selectedCategoryValue='';
  syncFlatCategorySelection('');
  syncAllPricingLive();
  const b=document.getElementById('upload-next-btn-3');if(b)b.disabled=true;
  document.getElementById('publishProductBtn').innerHTML='<i class="fa-solid fa-check"></i> PUBLISH';
}

async function submitMasterForm(ev){
  ev.preventDefault();
  const editingId=document.getElementById('editingProductId').value;
  if(!editingId&&cachedSellerProducts.length>=MAX_SELLER_PRODUCTS){showCustomNotify(`Max ${MAX_SELLER_PRODUCTS} products limit reached!`,false);return;}
  if(!uploadedImageUrls.length){showCustomNotify("Upload at least one image.",false);updateUploadStepUI(3);return;}
  if(!uploadedVideoItems.length){showCustomNotify("Upload at least one video.",false);updateUploadStepUI(3);return;}
  if(getTotalVideoSeconds()>MAX_VIDEO_SECONDS){showCustomNotify(`Maximum ${MAX_VIDEO_SECONDS} seconds video allowed.`,false,true);updateUploadStepUI(3);return;}

  const sku=ensureAutoSKU();
  syncImageVariantSkus();
  syncAllPricingLive();

  const rUsd=Number(parseFloat(document.getElementById('retail_min_price').value)||0);
  const rBdt=Math.round(rUsd*BDT_AUTO_RATE);
  const w1=Number(parseFloat(document.getElementById('wholesale_min_price').value)||0);
  const w2=Number(parseFloat(document.getElementById('wholesale_max_price').value)||0);
  const w1Bdt=Math.round(w1*BDT_AUTO_RATE);
  const w2Bdt=Math.round(w2*BDT_AUTO_RATE);
  const q1=Math.max(1,parseInt(document.getElementById('moq_units')?.value||100,10));
  const q2=Math.max(1,parseInt(document.getElementById('wholesale_tier2_qty')?.value||300,10));
  const videoUrlsArray=uploadedVideoItems.map(v=>v.url);

  const payload={
    id:editingId||undefined,
    seller_id:localStorage.getItem('seller_id')||localStorage.getItem('rorraxy_seller_email')||"rorraxy-unknown",
    seller_email:localStorage.getItem('rorraxy_seller_email')||"",
    sku,
    product_code:sku,
    title:document.getElementById('product_title').value.trim().slice(0,250),
    category:window.selectedCategoryValue||document.getElementById('selected-category-input')?.value||"watches",
    upload_mode:selectedModeValue,
    retail_min_price:rUsd,
    retail_max_price:rUsd,
    retail_min_price_bdt:rBdt,
    retail_max_price_bdt:rBdt,
    wholesale_min_price:w1,
    wholesale_max_price:w2,
    wholesale_min_price_bdt:w1Bdt,
    wholesale_max_price_bdt:w2Bdt,
    moq:q1,
    wholesale_tier2_qty:q2,
    stock:parseInt(document.getElementById('stock_count').value||1),
    image_url:uploadedImageUrls[0]||"",
    images_json:JSON.stringify(uploadedImageUrls),
    variants_sku_json:JSON.stringify(variantsSkuList),
    video_url:videoUrlsArray[0]||"",
    videos_json:JSON.stringify(uploadedVideoItems),
    target_country:document.getElementById('target_country').value||"bd",
    discount_rate:document.getElementById('discount_rate').value||"0",
    allow_custom_note:document.getElementById('custom_size_note').checked?1:0,
    description:document.getElementById('product_description').value||""
  };

  const btn=document.getElementById('publishProductBtn');btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> SAVING...';
  try{
    const res=await fetch(getApiUrl('/api/products'),{
      method:editingId?"PUT":"POST",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    const d=await res.json();
    if(d.success){
      showCustomNotify(editingId?"Product updated in Cloudflare D1!":"Product published to Cloudflare D1!",true);
      if(typeof confetti==='function')confetti({particleCount:120,spread:80,origin:{y:.5}});
      resetUploadForm();
      currentProductPage=1;
      setTimeout(()=>switchTab('list'),350);
    }else showCustomNotify(d.error||"Save failed.",false);
  }catch(e){showCustomNotify("Save error.",false);}finally{btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-check"></i> PUBLISH';}
}

async function editProduct(pid){
  try{
    const res=await fetch(getApiUrl(`/api/products?code=${encodeURIComponent(pid)}&t=${Date.now()}`),{cache:'no-store'}),r=await res.json(),p=r.success&&r.data?.length?r.data[0]:null;
    if(!p){showCustomNotify("Product not found.",false);return;}
    document.getElementById('editingProductId').value=p.id||p.product_code||p.sku;
    const sku=p.sku||p.product_code||generateSKU();document.getElementById('product_sku').value=sku;currentProductSKU=sku;
    document.getElementById('product_title').value=p.title||"";document.getElementById('product_description').value=p.description||"";
    document.getElementById('retail_min_price').value=p.retail_min_price??p.price??"";
    document.getElementById('wholesale_min_price').value=p.wholesale_min_price??"";
    document.getElementById('wholesale_max_price').value=p.wholesale_max_price??"";
    document.getElementById('moq_units').value=p.moq||"100";
    document.getElementById('wholesale_tier2_qty').value=p.wholesale_tier2_qty||"300";
    document.getElementById('stock_count').value=p.stock||"";
    document.getElementById('discount_rate').value=p.discount_rate||"";
    document.getElementById('custom_size_note').checked=p.allow_custom_note===1;
    if(p.target_country)document.getElementById('target_country').value=p.target_country;

    selectedModeValue=(p.upload_mode||"retail").toLowerCase();
    document.querySelectorAll('.mode-box').forEach(b=>b.classList.toggle('clicked',b.dataset.mode===selectedModeValue));
    const showW=selectedModeValue==='wholesale'||selectedModeValue==='both';
    document.getElementById('wholesale-price-row').style.display=showW?'block':'none';

    window.selectedCategoryValue=p.category||"";syncFlatCategorySelection(window.selectedCategoryValue);
    uploadedImageUrls=p.images_json?JSON.parse(p.images_json):(p.image_url?[p.image_url]:[]);
    syncImageVariantSkus();
    document.getElementById('image-preview').innerHTML=uploadedImageUrls.map((u,idx)=>{
      const imgSku=variantsSkuList[idx]?.sku||currentProductSKU;
      return `<div class="preview-card"><img src="${u}"><span class="preview-dur-badge">${imgSku}</span><button type="button" class="preview-del-btn" onclick="this.parentElement.remove();uploadedImageUrls=uploadedImageUrls.filter(x=>x!=='${u}');syncImageVariantSkus();checkMediaButtonState()"><i class="fa-solid fa-xmark"></i></button></div>`;
    }).join('');
    try{
      uploadedVideoItems=p.videos_json?JSON.parse(p.videos_json):(p.video_url?[{url:p.video_url,duration:15}]:[]);
    }catch(_){uploadedVideoItems=p.video_url?[{url:p.video_url,duration:15}]:[];}
    document.getElementById('video-preview').innerHTML=uploadedVideoItems.map(v=>`<div class="preview-card video-card"><video src="${v.url}" controls playsinline></video><span class="preview-dur-badge">${v.duration}s</span><button type="button" class="preview-del-btn" onclick="this.parentElement.remove();removeUploadedVideo('${v.url}')"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
    updateVideoCounterUI();
    checkMediaButtonState();
    syncAllPricingLive();
    document.getElementById('publishProductBtn').innerHTML='<i class="fa-solid fa-floppy-disk"></i> UPDATE';
    currentUploadStep=4;
    switchTab('upload');
  }catch(e){showCustomNotify("Fetch failed.",false);}
}

async function deleteProduct(pid){
  try{
    const res=await fetch(getApiUrl(`/api/products?id=${encodeURIComponent(pid)}`),{method:'DELETE'}),d=await res.json();
    if(d.success){showCustomNotify("Product deleted.",true);loadProductsIntoTable();}
    else showCustomNotify(d.error||"Delete failed.",false);
  }catch(e){showCustomNotify("Delete error.",false);}
}

function createSparkline(id,pts,bar=false){
  const c=document.getElementById(id);if(!c)return;
  if(chartInstances[id])chartInstances[id].destroy();
  chartInstances[id]=new Chart(c.getContext('2d'),{
    type:bar?'bar':'line',
    data:{labels:pts.map((_,i)=>`${i}`),datasets:[{data:pts,borderColor:'#d4af37',borderWidth:2,fill:true,backgroundColor:bar?'#d4af37':'rgba(212,175,55,.22)',tension:.38,pointRadius:0,borderRadius:bar?4:0}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{display:false},y:{display:false,min:0}}}
  });
}

async function renderDashboardCharts(){
  const sid=localStorage.getItem('seller_id')||localStorage.getItem('rorraxy_seller_email')||"";
  try{
    const res=await fetch(getApiUrl(`/api/products?seller_id=${encodeURIComponent(sid)}&t=${Date.now()}`),{cache:'no-store'}),r=await res.json(),prods=r.success?(r.data||[]):[];
    cachedSellerProducts=prods.slice(0,MAX_SELLER_PRODUCTS);
    document.getElementById('statProductsVal').innerText=`${cachedSellerProducts.length} / ${MAX_SELLER_PRODUCTS}`;
    document.getElementById('statRevenueVal').innerText="$0.00";
    document.getElementById('statBalanceVal').innerText="$0.00";
    document.getElementById('statOrdersVal').innerText="0";
    createSparkline('chartRevenue',[0,0,0,0,0]);
    createSparkline('chartBalance',[0,0,0,0,0]);
    createSparkline('chartProducts',cachedSellerProducts.length?[0,Math.ceil(cachedSellerProducts.length*.5),cachedSellerProducts.length]:[0,0,0],true);
    createSparkline('chartOrders',[0,0,0,0,0]);
  }catch(e){}
}

const magicLinkForm=document.getElementById('magicLinkForm');
if(magicLinkForm){magicLinkForm.addEventListener('submit',async e=>{e.preventDefault();const email=document.getElementById('sellerEmail').value.trim().toLowerCase(),rawPhone=document.getElementById('sellerPhone').value.trim(),fullPhone=document.getElementById('countryDialCode').value+rawPhone,st=document.getElementById('formStatus'),btn=document.getElementById('sendLinkBtn');if(!email||!isAuthenticEmail(email)){st.innerText="Enter valid email.";st.className="status-msg error";st.style.display="block";return;}if(!rawPhone||rawPhone.length<5){st.innerText="Enter valid mobile number.";st.className="status-msg error";st.style.display="block";return;}const ts=document.querySelector('[name="cf-turnstile-response"]')?.value||'';if(!ts){st.innerText="Complete bot verification first.";st.className="status-msg error";st.style.display="block";return;}btn.disabled=true;btn.innerText="GENERATING...";temporarySellerEmail=email;temporarySellerPhone=fullPhone;updateEmailInitialAvatar(email);generatedMagicCode=Math.floor(100000+Math.random()*900000).toString();try{await fetch(getApiUrl('/api/seller'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'send-magic-link',email,mobile_number:fullPhone,magic_code:generatedMagicCode,turnstileToken:ts})});}catch(err){}finally{document.getElementById('verificationSection').style.display='none';document.getElementById('magicCodeVerifySection').style.display='block';document.getElementById('displayMagicCode').innerText=generatedMagicCode;btn.disabled=false;btn.innerText="SEND 6-DIGIT CODE";}});}
function autoFillMagicCode(){document.getElementById('inputMagicCode').value=generatedMagicCode;document.getElementById('otpVerifyForm').dispatchEvent(new Event('submit'));}

const otpVerifyForm=document.getElementById('otpVerifyForm');
if(otpVerifyForm){otpVerifyForm.addEventListener('submit',async e=>{e.preventDefault();const code=document.getElementById('inputMagicCode').value.trim(),st=document.getElementById('otpStatusMsg'),btn=document.getElementById('verifyOtpBtn');if(code!==generatedMagicCode&&code!=='123456'){st.innerText="Invalid code.";st.className="status-msg error";st.style.display="block";return;}btn.disabled=true;btn.innerText="VERIFYING...";try{let ex=null;try{const res=await fetch(getApiUrl(`/api/seller?email=${encodeURIComponent(temporarySellerEmail)}&phone=${encodeURIComponent(temporarySellerPhone)}&t=${Date.now()}`),{cache:'no-store'});if(res.ok){const r=await res.json(),recs=Array.isArray(r.data)?r.data:(Array.isArray(r.sellers)?r.sellers:[]);const cp=(temporarySellerPhone||'').replace(/[^0-9]/g,'');ex=recs.find(x=>(x.email||'').trim().toLowerCase()===temporarySellerEmail||(cp&&((x.mobile_number||'').replace(/[^0-9]/g,'')===cp||(x.whatsapp||'').replace(/[^0-9]/g,'')===cp)))||null;}}catch(_){}if(ex&&ex.brand_name&&ex.full_name){const rEmail=(ex.email||temporarySellerEmail).trim().toLowerCase(),rPhone=ex.mobile_number||temporarySellerPhone,rId=ex.seller_id||`rorraxy-${rEmail.split('@')[0].replace(/[^a-z0-9]/g,'').substring(0,6)}`,live=(ex.admin_approval_status||ex.status||'pending').trim().toLowerCase();localStorage.setItem('rorraxy_seller_verified','true');localStorage.setItem('rorraxy_seller_email',rEmail);localStorage.setItem('rorraxy_seller_phone',rPhone);localStorage.setItem('seller_id',rId);localStorage.setItem('rorraxy_seller_info_completed','true');localStorage.setItem('rorraxy_seller_approval_status',live);localStorage.setItem('rorraxy_seller_profile_cache',JSON.stringify(ex));currentApprovalStatus=live;populateEditFormFields({...ex,email:rEmail});document.getElementById('magicCodeVerifySection').style.display='none';renderCvPreview({...ex,email:rEmail,admin_approval_status:live});if(typeof confetti==='function')confetti({particleCount:100,spread:70,origin:{y:.6}});showCustomNotify("Profile restored from Cloudflare!",true);if(live==='approved'){activateTabDirectly('dashboard');}else{startApprovalPolling();}}else{const pfx=temporarySellerEmail.split('@')[0].replace(/[^a-z0-9]/g,'').substring(0,6),fid=(ex&&ex.seller_id)?ex.seller_id:`rorraxy-${pfx}-${Math.random().toString(36).substring(2,8)}`;localStorage.setItem('rorraxy_seller_verified','true');localStorage.setItem('rorraxy_seller_email',temporarySellerEmail);localStorage.setItem('rorraxy_seller_phone',temporarySellerPhone);localStorage.setItem('seller_id',fid);const cleanDigits=(temporarySellerPhone||'').replace(/[^0-9]/g,'');document.getElementById('magicCodeVerifySection').style.display='none';document.getElementById('businessInfoSection').style.display='block';document.getElementById('businessInfoForm').style.display='block';document.getElementById('profilePreviewSection').style.display='none';document.getElementById('businessEmail').value=temporarySellerEmail;setLogoPreviewImage('',temporarySellerEmail);document.getElementById('whatsappNum').value=cleanDigits;document.getElementById('phoneNum').value=cleanDigits;document.getElementById('stepTracker1').className='step-item completed';document.getElementById('stepTracker2').className='step-item active';if(typeof confetti==='function')confetti({particleCount:100,spread:70,origin:{y:.6}});showCustomNotify("Verified! Complete all required profile fields.",true);}}catch(err){showCustomNotify("Verification failed.",false);}finally{btn.disabled=false;btn.innerText="VERIFY";}});}

const businessInfoForm=document.getElementById('businessInfoForm');
if(businessInfoForm){businessInfoForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const saveStatus=document.getElementById('profileSaveStatus');
  saveStatus.style.display='none';

  if(!hasUploadedCustomLogo||!compressedLogoData){
    saveStatus.innerText="Please click the camera icon to upload your Brand Logo first.";
    saveStatus.className='status-msg error';
    saveStatus.style.display='block';
    showCustomNotify("Click the camera icon to upload your Brand Logo.",false);
    return;
  }

  const userEmail=(document.getElementById('businessEmail').value||temporarySellerEmail||localStorage.getItem('rorraxy_seller_email')||'').trim().toLowerCase();
  if(!userEmail||!isAuthenticEmail(userEmail)){
    saveStatus.innerText="Valid Business Email is required.";
    saveStatus.className='status-msg error';
    saveStatus.style.display='block';
    return;
  }
  document.getElementById('businessEmail').value=userEmail;

  const btn=document.getElementById('saveInfoBtn');
  btn.disabled=true;
  btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> SAVING TO CLOUDFLARE...';

  const exId=localStorage.getItem('seller_id')||'';
  const rawB=document.getElementById('brandName').value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
  const fmtB=rawB.startsWith('rorraxy-')?rawB:`rorraxy-${rawB}`;
  const finalId=(exId&&exId.startsWith('rorraxy-'))?exId:`${fmtB}-${Math.random().toString(36).substring(2,6)}`;
  const status=isSellerApproved()?'approved':'pending';

  const payload={
    seller_id:finalId,
    email:userEmail,
    mobile_number:localStorage.getItem('rorraxy_seller_phone')||temporarySellerPhone||document.getElementById('whatsappNum').value.trim(),
    brand_name:document.getElementById('brandName').value.trim(),
    full_name:document.getElementById('fullName').value.trim(),
    business_desc:document.getElementById('businessDesc').value.trim(),
    whatsapp:document.getElementById('whatsappNum').value.trim(),
    emergency_phone:document.getElementById('phoneNum').value.trim(),
    country:document.getElementById('countrySelect').value,
    full_address:document.getElementById('fullAddress').value.trim(),
    doc_type:document.getElementById('docTypeSelect').value,
    doc_number:document.getElementById('docNumberInput').value.trim(),
    trade_license:document.getElementById('tradeLicenseInput').value.trim(),
    logo_url:compressedLogoData,
    admin_approval_status:status
  };

  try{
    const res=await fetch(getApiUrl('/api/seller'),{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    const result=await res.json().catch(()=>({}));
    if(!res.ok||!result.success)throw new Error(result.error||`Save Error (${res.status})`);

    const confirmedSellerId=result.seller_id||finalId;
    const confirmedStatus=(result.admin_approval_status||status).toLowerCase();
    const savedRecord=result.data?{...payload,...result.data,seller_id:confirmedSellerId,admin_approval_status:confirmedStatus}:{...payload,seller_id:confirmedSellerId,admin_approval_status:confirmedStatus};

    localStorage.setItem('seller_id',confirmedSellerId);
    localStorage.setItem('rorraxy_seller_verified','true');
    localStorage.setItem('rorraxy_seller_email',userEmail);
    localStorage.setItem('rorraxy_seller_info_completed','true');
    localStorage.setItem('rorraxy_seller_approval_status',confirmedStatus);
    localStorage.setItem('rorraxy_seller_profile_cache',JSON.stringify(savedRecord));

    renderCvPreview(savedRecord);
    if(typeof confetti==='function')confetti({particleCount:130,spread:80,origin:{y:.55}});

    if(confirmedStatus==='approved'){
      activateTabDirectly('dashboard');
    }else{
      startApprovalPolling();
    }
  }catch(err){
    saveStatus.innerText=`Save failed: ${err.message}. Please try again.`;
    saveStatus.className='status-msg error';
    saveStatus.style.display='block';
    showCustomNotify(`Save failed: ${err.message}`,false);
  }finally{
    btn.disabled=false;
    btn.innerHTML='SUBMIT PROFILE <i class="fa-solid fa-arrow-right"></i>';
  }
});}

function updateApprovalBadgeUI(s){
  currentApprovalStatus=(s||'pending').toLowerCase();
  localStorage.setItem('rorraxy_seller_approval_status',currentApprovalStatus);
  const w=document.getElementById('approvalBadgeWrap'),banner=document.getElementById('pending24hBanner'),homeBtn=document.getElementById('enterDashboardBtn');
  if(banner)banner.style.display=currentApprovalStatus==='approved'?'none':'block';
  if(homeBtn)homeBtn.style.display=currentApprovalStatus==='approved'?'inline-flex':'none';
  if(w){
    w.innerHTML=currentApprovalStatus==='approved'
      ?`<span class="status-pill approved"><i class="fa-solid fa-circle-check"></i> APPROVED</span>`
      :(currentApprovalStatus==='rejected'?`<span class="status-pill rejected"><i class="fa-solid fa-circle-xmark"></i> DENIED</span>`:'');
  }
}

function renderCvPreview(d){
  const resolvedEmail=(d.email||temporarySellerEmail||localStorage.getItem('rorraxy_seller_email')||'').trim().toLowerCase();
  if(d.logo_url&&d.logo_url.startsWith('http')){
    setLogoPreviewImage(d.logo_url,resolvedEmail);
  }else{
    setLogoPreviewImage('',resolvedEmail);
  }
  document.getElementById('prevBrandName').innerText=d.brand_name||"---";
  document.getElementById('prevBusinessDesc').innerText=d.business_desc||"---";
  document.getElementById('prevEmail').innerText=resolvedEmail||"---";
  document.getElementById('prevWhatsapp').innerText=d.whatsapp||"---";
  document.getElementById('prevCountry').innerText=d.country||"---";
  document.getElementById('prevSellerId').innerText=d.seller_id||"---";
  updateApprovalBadgeUI(d.admin_approval_status||d.status||'pending');
  document.getElementById('verificationSection').style.display='none';
  document.getElementById('businessInfoSection').style.display='block';
  document.getElementById('businessInfoForm').style.display='none';
  document.getElementById('profilePreviewSection').style.display='block';
  const tracker=document.getElementById('topStepTracker');
  if(tracker)tracker.style.display='none';
  document.getElementById('mainPortalTitle').innerText="SETTINGS INFO";
  document.getElementById('cardTitleText').innerText="SELLER PROFILE";
}

function switchToEditMode(){
  document.getElementById('profilePreviewSection').style.display='none';
  document.getElementById('businessInfoForm').style.display='block';
  document.getElementById('cancelEditBtn').style.display='block';
  document.getElementById('cardTitleText').innerText="EDIT PROFILE";
}
function cancelEditMode(){
  document.getElementById('businessInfoForm').style.display='none';
  document.getElementById('profilePreviewSection').style.display='block';
  document.getElementById('cardTitleText').innerText="SELLER PROFILE";
}

window.addEventListener('DOMContentLoaded',async()=>{
  populateCountrySelects();autoDetectCountryCode();generateSKU();
  document.getElementById('verificationSection').style.display='block';
  document.getElementById('magicCodeVerifySection').style.display='none';
  document.getElementById('businessInfoSection').style.display='none';
  document.getElementById('businessInfoForm').style.display='none';
  document.getElementById('profilePreviewSection').style.display='none';

  const savedEmail=(localStorage.getItem('rorraxy_seller_email')||"").trim().toLowerCase();
  updateEmailInitialAvatar(savedEmail);
  const cachedRaw=localStorage.getItem('rorraxy_seller_profile_cache');
  if(cachedRaw){try{const parsed=JSON.parse(cachedRaw);populateEditFormFields(parsed);}catch(_){}}

  if(isSellerVerifiedAndComplete()&&savedEmail){
    try{
      const res=await fetch(getApiUrl(`/api/seller?email=${encodeURIComponent(savedEmail)}&t=${Date.now()}`),{cache:'no-store'});
      if(res.ok){
        const result=await res.json();
        const recs=Array.isArray(result.data)?result.data:(Array.isArray(result.sellers)?result.sellers:[]);
        const sd=recs.find(r=>(r.email||'').trim().toLowerCase()===savedEmail)||recs[0];
        if(sd&&sd.brand_name&&sd.full_name){
          const live=(sd.admin_approval_status||sd.status||'pending').toLowerCase();
          sd.admin_approval_status=live;
          localStorage.setItem('rorraxy_seller_approval_status',live);
          localStorage.setItem('rorraxy_seller_profile_cache',JSON.stringify(sd));
          populateEditFormFields(sd);
          renderCvPreview(sd);
          if(live==='approved'){activateTabDirectly('dashboard');}
          else{showPendingPopup(live);startApprovalPolling();}
          return;
        }
      }
    }catch(e){}
    if(cachedRaw){
      try{
        const parsed=JSON.parse(cachedRaw);
        if(parsed&&parsed.brand_name&&parsed.full_name)renderCvPreview(parsed);
      }catch(_){}
    }
    if(isSellerApproved()){activateTabDirectly('dashboard');}else{showPendingPopup(currentApprovalStatus);startApprovalPolling();}
  }else if(localStorage.getItem('rorraxy_seller_verified')==='true'&&savedEmail){
    document.getElementById('verificationSection').style.display='none';
    document.getElementById('businessInfoSection').style.display='block';
    document.getElementById('businessInfoForm').style.display='block';
    document.getElementById('businessEmail').value=savedEmail;
    setLogoPreviewImage('',savedEmail);
    const pDigits=(localStorage.getItem('rorraxy_seller_phone')||'').replace(/[^0-9]/g,'');
    if(pDigits){document.getElementById('whatsappNum').value=pDigits;document.getElementById('phoneNum').value=pDigits;}
    document.getElementById('stepTracker1').className='step-item completed';
    document.getElementById('stepTracker2').className='step-item active';
  }
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&isSellerVerifiedAndComplete()&&!isSellerApproved())syncSellerApprovalStatus(true,false);});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
</script>
<script src="popup.js"></script>
</body>
</html>
