// masterPage.js: log clicks on a shared "Book" button (for example a footer button).
//
// Setup (see the README):
//   1. In the Wix editor, give the button the ID in BTN_ID below.
//   2. Create a CMS collection with the ID in COLLECTION (fields in the README).
//   3. Paste this file into the site's masterPage.js, or use masterPage-merge-snippet.js
//      if masterPage.js already has a $w.onReady.
//
// Documented Velo APIs used: wix-location-frontend, wix-site-frontend, wix-data.

import wixLocationFrontend from 'wix-location-frontend';
import wixSiteFrontend from 'wix-site-frontend';
import wixData from 'wix-data';

const COLLECTION = 'BookClicks';     // CMS collection ID
const BTN_ID = '#bookFooterBtn';     // button ID set in the Wix editor
const DEDUPE_MS = 1500;              // ignore a second click on the same page inside this window
const BOOK_URL = '/book';            // where the button sends the visitor

let lastKey = '';
let lastAt = 0;

function currentPath() {
    const parts = wixLocationFrontend.path || [];
    return parts.length ? '/' + parts.join('/') : '/';
}

function logBookClick() {
    const path = currentPath();
    const now = Date.now();
    if (path === lastKey && now - lastAt < DEDUPE_MS) {
        return;
    }
    lastKey = path;
    lastAt = now;

    const currentPage = wixSiteFrontend.currentPage;
    const pageName = currentPage && currentPage.name;
    const row = {
        page: pageName || path,
        path: path,
        clickedAt: new Date()
    };

    wixData.insert(COLLECTION, row)
        .catch((err) => console.error(COLLECTION + ' insert failed', err));
}

export function bindBookClick() {
    let btn;
    try {
        btn = $w(BTN_ID);
    } catch (e) {
        return;
    }
    if (!btn) {
        return;
    }
    // Safety net: if the editor link is missing, set it in code.
    try {
        if (!btn.link) {
            btn.link = BOOK_URL;
            btn.target = '_self';
        }
    } catch (e) { /* ignore */ }
    btn.onClick(() => {
        logBookClick();
        wixLocationFrontend.to(BOOK_URL);
    });
}

$w.onReady(function () {
    bindBookClick();
});
