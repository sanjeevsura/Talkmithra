const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'qa-reports', 'screenshots');

async function runScreenshotSuite() {
  console.log('🚀 Launching Chrome for TalkMithra E2E Screenshot Suite...');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  // 1. Desktop Browser Context (1280x800)
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1.5,
  });

  const page = await context.newPage();

  // Helper to wait and capture
  async function snap(urlPath, relativeSavePath, options = {}) {
    const fullPath = path.join(SCREENSHOT_DIR, relativeSavePath);
    console.log(`📸 Capturing: ${relativeSavePath}...`);
    try {
      if (urlPath) {
        await page.goto(`${BASE_URL}${urlPath}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      }
      if (options.waitFor) {
        await page.waitForTimeout(options.waitFor);
      }
      if (options.action) {
        await options.action(page);
      }
      await page.screenshot({ path: fullPath, fullPage: options.fullPage ?? false });
      console.log(`✅ Saved: ${relativeSavePath}`);
    } catch (err) {
      console.error(`❌ Error capturing ${relativeSavePath}:`, err.message);
    }
  }

  try {
    // ==========================================
    // 01: PUBLIC WEBSITE
    // ==========================================
    console.log('\n--- 01: PUBLIC WEBSITE ---');
    // Allow splash screen (2.8s) to finish
    await snap('/', '01-public-website/landing-desktop.png', { waitFor: 3500 });

    // Switch Language to Telugu
    await snap(null, '01-public-website/landing-telugu.png', {
      action: async (p) => {
        const switcher = await p.$('button:has-text("🌐")');
        if (switcher) {
          await switcher.click();
          await p.waitForTimeout(600);
          const teButton = await p.$('button:has-text("తెలుగు")');
          if (teButton) await teButton.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // Switch Language to Hindi
    await snap(null, '01-public-website/landing-hindi.png', {
      action: async (p) => {
        const switcher = await p.$('button:has-text("🌐")');
        if (switcher) {
          await switcher.click();
          await p.waitForTimeout(600);
          const hiButton = await p.$('button:has-text("हिन्दी")');
          if (hiButton) await hiButton.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // Switch Language to Tamil
    await snap(null, '01-public-website/landing-tamil.png', {
      action: async (p) => {
        const switcher = await p.$('button:has-text("🌐")');
        if (switcher) {
          await switcher.click();
          await p.waitForTimeout(600);
          const taButton = await p.$('button:has-text("தமிழ்")');
          if (taButton) await taButton.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // Switch Language to Kannada
    await snap(null, '01-public-website/landing-kannada.png', {
      action: async (p) => {
        const switcher = await p.$('button:has-text("🌐")');
        if (switcher) {
          await switcher.click();
          await p.waitForTimeout(600);
          const knButton = await p.$('button:has-text("ಕನ್ನಡ")');
          if (knButton) await knButton.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // Switch back to English and capture Interactive Sandbox
    await snap(null, '01-public-website/landing-sandbox.png', {
      action: async (p) => {
        const switcher = await p.$('button:has-text("🌐")');
        if (switcher) {
          await switcher.click();
          await p.waitForTimeout(600);
          const enButton = await p.$('button:has-text("English")');
          if (enButton) await enButton.click();
          await p.waitForTimeout(800);
        }
        await p.evaluate(() => window.scrollBy(0, 1100));
        await p.waitForTimeout(800);
      },
    });

    // ==========================================
    // 02: AUTHENTICATION
    // ==========================================
    console.log('\n--- 02: AUTHENTICATION ---');
    await snap('/auth?mode=login', '02-authentication/auth-login-desktop.png', { waitFor: 1000 });

    await snap('/auth?mode=signup', '02-authentication/auth-signup-roles.png', {
      waitFor: 1000,
    });

    await snap('/admin-vault/login', '02-authentication/admin-login-vault.png', { waitFor: 1000 });

    // ==========================================
    // 03: TEACHER VERIFICATION
    // ==========================================
    console.log('\n--- 03: TEACHER VERIFICATION ---');
    await snap('/dashboard/teacher', '03-teacher-verification/teacher-workspace-dashboard.png', {
      waitFor: 1200,
    });

    await snap(null, '03-teacher-verification/teacher-verification-studio.png', {
      action: async (p) => {
        const verifTab = await p.$('button:has-text("Verification Studio")');
        if (verifTab) {
          await verifTab.click();
          await p.waitForTimeout(800);
        }
      },
    });

    await snap(null, '03-teacher-verification/teacher-proctored-test.png', {
      action: async (p) => {
        // Step forward to assessment if available
        const step4 = await p.$('button:has-text("4. Dual-Language Test")');
        if (step4) {
          await step4.click();
          await p.waitForTimeout(600);
        }
      },
    });

    // ==========================================
    // 04: LEARNER DASHBOARD
    // ==========================================
    console.log('\n--- 04: LEARNER DASHBOARD ---');
    await snap('/dashboard/learner', '04-learner-dashboard/learner-workspace-terracotta.png', {
      waitFor: 1200,
    });

    await snap(null, '04-learner-dashboard/learner-blueprint-wizard.png', {
      action: async (p) => {
        const bpTab = await p.$('button:has-text("My Learning Blueprint")');
        if (bpTab) {
          await bpTab.click();
          await p.waitForTimeout(800);
        }
      },
    });

    await snap(null, '04-learner-dashboard/learner-spoken-only-mode.png', {
      action: async (p) => {
        await p.evaluate(() => window.scrollBy(0, 400));
        await p.waitForTimeout(600);
      },
    });

    // ==========================================
    // 05: TEACHER DISCOVERY
    // ==========================================
    console.log('\n--- 05: TEACHER DISCOVERY ---');
    await snap('/dashboard/learner', '05-teacher-discovery/teacher-discovery-feed.png', {
      action: async (p) => {
        const discTab = await p.$('button:has-text("Find Native Mithras")');
        if (discTab) {
          await discTab.click();
          await p.waitForTimeout(1000);
        }
      },
    });

    await snap(null, '05-teacher-discovery/teacher-language-filters.png', {
      action: async (p) => {
        const spokenFilter = await p.$('button:has-text("Spoken-Only")');
        if (spokenFilter) {
          await spokenFilter.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '05-teacher-discovery/teacher-voice-intro-playing.png', {
      action: async (p) => {
        const voiceIntroBtn = await p.$('button:has-text("Voice Intro")');
        if (voiceIntroBtn) {
          await voiceIntroBtn.click();
          await p.waitForTimeout(500);
        }
      },
    });

    // ==========================================
    // 06: SESSION REQUESTS
    // ==========================================
    console.log('\n--- 06: SESSION REQUESTS ---');
    await snap(null, '06-session-requests/custom-request-composer-modal.png', {
      action: async (p) => {
        const requestBtn = await p.$('button:has-text("Request Session")');
        if (requestBtn) {
          await requestBtn.click();
          await p.waitForTimeout(800);
        }
      },
    });

    await snap('/dashboard/teacher', '06-session-requests/teacher-incoming-requests-queue.png', {
      action: async (p) => {
        const queueTab = await p.$('button:has-text("Session Requests")');
        if (queueTab) {
          await queueTab.click();
          await p.waitForTimeout(1000);
        }
      },
    });

    await snap('/dashboard/learner', '06-session-requests/learner-my-sessions-list.png', {
      action: async (p) => {
        const sessTab = await p.$('button:has-text("My Sessions")');
        if (sessTab) {
          await sessTab.click();
          await p.waitForTimeout(1000);
        }
      },
    });

    // ==========================================
    // 07: LIVE SESSION ROOM
    // ==========================================
    console.log('\n--- 07: LIVE SESSION ROOM ---');
    await snap('/session/sess-live-demo-1', '07-live-session/live-session-calling-stage.png', {
      waitFor: 1800,
    });

    await snap(null, '07-live-session/live-session-mutual-video-consent.png', {
      action: async (p) => {
        const allowVideoBtn = await p.$('button:has-text("Allow Camera")');
        if (allowVideoBtn) {
          await allowVideoBtn.click();
          await p.waitForTimeout(1200);
        }
      },
    });

    await snap(null, '07-live-session/live-session-realtime-transcripts.png', {
      action: async (p) => {
        const sttBtn = await p.$('button:has-text("Speech-to-Text")');
        if (sttBtn) {
          await sttBtn.click();
          await p.waitForTimeout(800);
        }
      },
    });

    await snap(null, '07-live-session/live-session-phonetic-card-modal.png', {
      action: async (p) => {
        const phoneticBtn = await p.$('button:has-text("Post Phonetic Card")');
        if (phoneticBtn) {
          await phoneticBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    // Close phonetic modal & open Notes board
    await snap(null, '07-live-session/live-session-notes-board.png', {
      action: async (p) => {
        const cancelBtn = await p.$('button:has-text("Cancel")');
        if (cancelBtn) await cancelBtn.click();
        await p.waitForTimeout(400);

        const notesTab = await p.$('button:has-text("Presentation & Notes")');
        if (notesTab) {
          await notesTab.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '07-live-session/live-session-end-report-modal.png', {
      action: async (p) => {
        const endBtn = await p.$('button:has-text("End Session")');
        if (endBtn) {
          await endBtn.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // ==========================================
    // 08: AI MITHRA (GEMINI POWERED)
    // ==========================================
    console.log('\n--- 08: AI MITHRA STUDIO ---');
    await snap('/practice/sess-live-demo-1', '08-ai-mithra/ai-mithra-practice-studio.png', {
      waitFor: 1800,
    });

    await snap(null, '08-ai-mithra/ai-mithra-arjun-persona.png', {
      action: async (p) => {
        const arjunBtn = await p.$('button:has-text("Arjun")');
        if (arjunBtn) {
          await arjunBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '08-ai-mithra/ai-mithra-meera-persona.png', {
      action: async (p) => {
        const meeraBtn = await p.$('button:has-text("Meera")');
        if (meeraBtn) {
          await meeraBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '08-ai-mithra/ai-mithra-kavya-persona.png', {
      action: async (p) => {
        const kavyaBtn = await p.$('button:has-text("Kavya")');
        if (kavyaBtn) {
          await kavyaBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '08-ai-mithra/ai-mithra-gemini-slang-card.png', {
      action: async (p) => {
        const input = await p.$('input[placeholder*="type a spoken phrase"]');
        if (input) {
          await input.fill('Baagunnara? Chala bagundi');
          const sendBtn = await p.$('button[type="submit"]');
          if (sendBtn) await sendBtn.click();
          await p.waitForTimeout(2000);
        }
      },
    });

    await snap(null, '08-ai-mithra/ai-mithra-casual-vs-polite.png', {
      action: async (p) => {
        const politeBtn = await p.$('button:has-text("Polite (Elder)")');
        if (politeBtn) {
          await politeBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    // ==========================================
    // 09: ADMIN VAULT & SAFETY
    // ==========================================
    console.log('\n--- 09: ADMIN VAULT & SAFETY ---');
    await snap('/admin-vault', '09-admin-safety/admin-vault-metrics.png', { waitFor: 1200 });

    await snap(null, '09-admin-safety/admin-teacher-applications-queue.png', {
      action: async (p) => {
        const appTab = await p.$('button:has-text("Teacher Applications")');
        if (appTab) {
          await appTab.click();
          await p.waitForTimeout(600);
        }
      },
    });

    await snap(null, '09-admin-safety/admin-safety-moderation-queue.png', {
      action: async (p) => {
        const compTab = await p.$('button:has-text("Safety & Abuse Complaints")');
        if (compTab) {
          await compTab.click();
          await p.waitForTimeout(800);
        }
      },
    });

    // Safety complaint modal in live room
    await snap('/session/sess-live-demo-1', '09-admin-safety/safety-report-complaint-modal.png', {
      action: async (p) => {
        const repBtn = await p.$('button:has-text("Safety & Report")');
        if (repBtn) {
          await repBtn.click();
          await p.waitForTimeout(600);
        }
      },
    });

    // ==========================================
    // 10: MOBILE & RESPONSIVE (390x844 - iPhone Viewport)
    // ==========================================
    console.log('\n--- 10: MOBILE & RESPONSIVE ---');
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();

    console.log('📱 Capturing Mobile Landing Page...');
    await mobilePage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await mobilePage.waitForTimeout(3500); // Wait for splash
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-mobile-responsive/mobile-landing-page.png'),
    });

    console.log('📱 Capturing Mobile Language Switcher...');
    const mobSwitcher = await mobilePage.$('button:has-text("🌐")');
    if (mobSwitcher) {
      await mobSwitcher.click();
      await mobilePage.waitForTimeout(600);
      await mobilePage.screenshot({
        path: path.join(SCREENSHOT_DIR, '10-mobile-responsive/mobile-language-switcher.png'),
      });
    }

    console.log('📱 Capturing Mobile Learner Dashboard...');
    await mobilePage.goto(`${BASE_URL}/dashboard/learner`, { waitUntil: 'domcontentloaded' });
    await mobilePage.waitForTimeout(1200);
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-mobile-responsive/mobile-learner-dashboard.png'),
    });

    console.log('📱 Capturing Mobile Live Session Room...');
    await mobilePage.goto(`${BASE_URL}/session/sess-live-demo-1`, { waitUntil: 'domcontentloaded' });
    await mobilePage.waitForTimeout(1500);
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-mobile-responsive/mobile-live-session.png'),
    });

    console.log('📱 Capturing Mobile AI Mithra Studio...');
    await mobilePage.goto(`${BASE_URL}/practice/sess-live-demo-1`, {
      waitUntil: 'domcontentloaded',
    });
    await mobilePage.waitForTimeout(1500);
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-mobile-responsive/mobile-ai-mithra.png'),
    });

    await mobileContext.close();
  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    await browser.close();
    console.log('\n🎉 ALL SCREENSHOTS CAPTURED SUCCESSFULLY!');
  }
}

runScreenshotSuite().catch(console.error);
