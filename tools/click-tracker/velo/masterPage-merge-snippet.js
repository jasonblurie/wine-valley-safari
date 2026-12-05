// MERGE SNIPPET: do not paste this as a second $w.onReady.
// 1. Add any missing imports at the top of the existing masterPage.js:
//      import wixLocationFrontend from 'wix-location-frontend';
//      import wixSiteFrontend from 'wix-site-frontend';
//      import wixData from 'wix-data';
// 2. Paste the helpers below (COLLECTION through bindBookClick).
// 3. Inside the existing $w.onReady (or exported onReady), append:
//      bindBookClick();
//
// Full standalone file: masterPage.js

import wixLocationFrontend from 'wix-location-frontend';
import wixSiteFrontend from 'wix-site-frontend';
import wixData from 'wix-data';

const COLLECTION = 'BookClicks';
const BTN_ID = '#bookFooterBtn';
const DEDUPE_MS = 1500;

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
    btn.onClick(() => {
        logBookClick();
    });
}

// Call from the existing masterPage onReady:
//   bindBookClick();
