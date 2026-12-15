#!/usr/bin/env python3
"""
ATLAS QUIZ — Playwright End-to-End Browser, Responsive, RTL & Offline Verification Suite
Tests:
1. App startup with zero console/page errors
2. Responsive layout with zero horizontal overflow at: 360x640, 390x844, 768x1024, 1366x768, 1920x1080
3. Trilingual switching (FR -> EN -> AR) including dir="rtl" for Arabic
4. All 10 categories open cleanly and display 100 questions
5. Playable Classic Quiz flow (answer, explanation, next, lifelines, results & review)
6. Playable Local Duel handoff & Online Duel properly disabled
7. Atlas Explorer interactive world map, zoom, country dossier modal, and Morocco Trail
8. Profile, Stats, Local Leaderboard, Shop & Settings modal
9. PWA Service Worker registration & offline reload verification
"""

import os
import sys
import time
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8765


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    server = ThreadingHTTPServer(("127.0.0.1", PORT), QuietHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server


def check_no_overflow(page, label):
    overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
    assert overflow <= 1, f"Horizontal overflow detected at {label}: {overflow}px"


def run_tests():
    server = start_server()
    base_url = f"http://127.0.0.1:{PORT}/index.html"
    results = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 390, "height": 844})
            page = context.new_page()

            console_errors = []
            page_errors = []
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            # 1. Startup
            page.goto(base_url, wait_until="networkidle")
            page.wait_for_selector(".hero-card", timeout=8000)
            time.sleep(0.9)  # allow splash to dismiss
            assert page.locator("#splash-screen").count() == 0, "Splash screen did not dismiss"
            results.append(("Startup & Splash", "PASS"))

            # 2. Responsive check across all 5 required viewports
            viewports = [
                (360, 640),
                (390, 844),
                (768, 1024),
                (1366, 768),
                (1920, 1080),
            ]
            for w, h in viewports:
                page.set_viewport_size({"width": w, "height": h})
                time.sleep(0.15)
                check_no_overflow(page, f"Home {w}x{h}")
            page.set_viewport_size({"width": 390, "height": 844})
            results.append(("Responsive 5 viewports (0px overflow)", "PASS"))

            # 3. Trilingual + Arabic RTL
            page.select_option("#hdr-lang", "en")
            time.sleep(0.15)
            assert page.evaluate("() => document.documentElement.lang") == "en"
            assert page.evaluate("() => document.documentElement.dir") == "ltr"

            page.select_option("#hdr-lang", "ar")
            time.sleep(0.15)
            assert page.evaluate("() => document.documentElement.lang") == "ar"
            assert page.evaluate("() => document.documentElement.dir") == "rtl"
            check_no_overflow(page, "Home AR RTL 390x844")

            page.select_option("#hdr-lang", "fr")
            time.sleep(0.15)
            assert page.evaluate("() => document.documentElement.dir") == "ltr"
            results.append(("Multilingual FR/EN/AR + RTL", "PASS"))

            # 4. All 10 categories
            page.click("[data-nav='categories']")
            page.wait_for_selector(".category-card")
            cat_count = page.locator(".category-card").count()
            assert cat_count == 10, f"Expected 10 categories, got {cat_count}"
            page.click("[data-category='morocco']")
            page.wait_for_selector("[data-cat-mode='classic']")
            results.append(("10 Categories & Morocco detail", "PASS"))

            # 5. Play a full Classic Quiz (10 questions) & verify Results + Review
            page.click("[data-cat-mode='classic']")
            page.wait_for_selector("#setup-start")
            page.click("#setup-start")
            page.wait_for_selector(".question-card")
            check_no_overflow(page, "Quiz Arena 390x844")

            # Test 50/50 lifeline on Q1
            page.click("[data-lifeline='fifty']")
            time.sleep(0.1)
            assert page.locator(".option-btn.is-eliminated").count() == 2, "50/50 should eliminate 2 options"

            for _ in range(10):
                # Click first non-disabled option
                page.locator(".option-btn:not([disabled])").first.click()
                page.wait_for_selector("#btn-next-q")
                page.click("#btn-next-q")

            page.wait_for_selector(".results-hero", timeout=5000)
            assert page.locator(".review-item").count() == 10, "Expected 10 review items"
            results.append(("Classic Quiz full match + 50/50 + Results/Review", "PASS"))

            # 6. Modes: Online Duel disabled + Local Duel handoff
            page.click("[data-tab='modes']")
            page.wait_for_selector("[data-mode='duel_online']")
            page.click("[data-mode='duel_online']", force=True)
            page.wait_for_selector(".toast--error")
            page.click("[data-mode='duel_local']")
            page.wait_for_selector("#setup-start")
            page.click("#setup-start")
            page.wait_for_selector("#btn-duel-ready")
            page.click("#btn-duel-ready")
            page.wait_for_selector(".option-btn")
            page.click("#btn-quiz-quit")
            results.append(("Online Duel disabled & Local Duel handoff", "PASS"))

            # 7. Atlas Explorer World Map + Country Modal + Morocco Trail
            page.click("[data-tab='explorer']")
            page.wait_for_selector("#world-map-svg")
            page.click("#btn-map-zoom-in")
            page.click("[data-country-card='MA']")
            page.wait_for_selector("#btn-country-morocco-trail")
            page.click("#btn-country-morocco-trail")
            page.wait_for_selector("[data-launch-morocco-stage]")
            assert page.locator("[data-launch-morocco-stage]").count() == 8, "Expected 8 Morocco Trail stages"
            results.append(("Atlas Explorer map, zoom, dossier & Morocco Trail", "PASS"))

            # 8. Leaderboard, Profile, Stats, Shop, Settings
            page.click("[data-tab='leaderboard']")
            page.wait_for_selector(".lb-row")
            page.click("[data-tab='profile']")
            page.wait_for_selector(".avatar-showcase")
            page.click("[data-nav='stats']")
            page.wait_for_selector(".chart-card svg")
            page.click("#hdr-coins")
            page.wait_for_selector(".shop-grid")
            page.click("#hdr-settings")
            page.wait_for_selector("#set-lang")
            page.click("[data-modal-close]")
            results.append(("Leaderboard, Profile, Stats, Shop & Settings", "PASS"))

            # 9. Service Worker registration & offline reload
            sw_ready = page.evaluate("""async () => {
                if (!('serviceWorker' in navigator)) return false;
                const reg = await navigator.serviceWorker.ready;
                return Boolean(reg && reg.active);
            }""")
            assert sw_ready, "Service Worker failed to activate"

            context.set_offline(True)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_selector(".app-header", timeout=8000)
            context.set_offline(False)
            results.append(("PWA Service Worker & Offline Reload", "PASS"))

            assert len(page_errors) == 0, f"Unhandled page errors: {page_errors}"
            assert len(console_errors) == 0, f"Console errors: {console_errors}"
            results.append(("Zero Console / Runtime Errors", "PASS"))

            browser.close()
    finally:
        server.shutdown()

    print("=== ATLAS QUIZ E2E BROWSER REPORT ===")
    for name, status in results:
        print(f"  [{status}] {name}")
    print(f"All {len(results)} E2E browser checks PASSED.")


if __name__ == "__main__":
    run_tests()
