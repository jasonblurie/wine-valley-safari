# Click tracker for a Wix "Book a tour" button

A tiny, dependency-free way to answer "which pages make people click our Book button?" on a Wix site.

- `velo/masterPage.js`: a Velo snippet that logs each click on a shared button (for example a footer "Book a tour" button) to a Wix CMS collection: page name, path and time.
- `count_clicks.py`: a read-only Python 3 script (standard library only) that counts the clicks per page over the last N days using the Wix Data REST API. The window is computed in your own time zone, so a "week" matches your week.

It was built for a small tour business's Wix site and has been in use there. This is the generic version: the collection, button and site IDs are placeholders you set yourself. No site IDs, tokens or click data are in this repository.

## How it was built (with Grok Bot)

The site owner runs the business with a team of Grok Bot agents. One bot owns the Wix site and made the Velo change; another asked for a weekly "what is working?" number for the Friday review. The snippet and the reader script were written by a Grok Bot agent from a plain-language brief, then checked by the owner against the live site and the CMS table. The bots' rule of thumb: read-only reporting should be a plain script that anyone (human or bot) can run, with the secret in an environment variable.

## Set up

1. **Create the collection.** In the Wix CMS add a collection with the ID `BookClicks` and these fields:

   | Field | Key | Type |
   | --- | --- | --- |
   | Page | `page` | Text |
   | Path | `path` | Text |
   | Clicked at | `clickedAt` | Date and time |

   Permissions: let site visitors **insert** (`ANYONE`), and keep read, update and remove for admins only. Visitors can add a row; they cannot read the data.
2. **Name the button.** In the editor, give the button the ID `bookFooterBtn` (or change `BTN_ID` in the snippet).
3. **Turn on Velo** and paste `velo/masterPage.js` into the site's `masterPage.js`. If that file already has a `$w.onReady`, use `velo/masterPage-merge-snippet.js` and call `bindBookClick()` from your existing handler instead of adding a second `onReady`.
4. Edit `BOOK_URL` in the snippet to your booking page. Publish.

Two small details: repeat clicks on the same page within 1.5 seconds are counted once, and the referrer is not stored (add `wix-window-frontend`'s `referrer` if you need it).

## Read the numbers

Create an API token (Wix API keys, permission "Read Data Items") and find the site's `metaSiteId`. Then:

```bash
export WIX_API_TOKEN='...'      # never commit this
export WIX_SITE_ID='...'        # the site's metaSiteId
python3 count_clicks.py
```

Optional settings: `CLICKS_COLLECTION` (default `BookClicks`), `CLICKS_DAYS` (default `7`) and `CLICKS_TZ` (default `Africa/Johannesburg`).

The script prints the total, then clicks per path, then the result of an aggregate pipeline so you can cross-check the two. It only reads.

## Tests

```bash
python3 -m unittest discover -s tests -v
```

The tests cover the grouping and the time window; they do not call Wix.

## Security notes

- The snippet only inserts three fields and holds no secret.
- The reader takes its token from the environment; `.gitignore` keeps token files and data exports out of the repository.
- Do not add test rows to a live collection.

## Licence

MIT, see `LICENSE`.
