const { chromium } = require('playwright-core');

(async () => {
  const b = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://localhost:3000/session/sess-live-demo-1', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  const repBtn = await p.$('button[title*="Report"], button:has-text("Safety & Report")');
  if (repBtn) {
    await repBtn.click();
    await p.waitForTimeout(1000);
    await p.screenshot({ path: 'qa-reports/screenshots/09-admin-safety/safety-report-complaint-modal.png' });
    console.log('✅ Captured safety modal screenshot successfully!');
  } else {
    console.warn('Could not locate safety report button');
  }
  await b.close();
})();
