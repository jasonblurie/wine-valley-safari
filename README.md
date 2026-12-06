# Wine Valley Safari

**The website and small tools behind a wine-tour company in Robertson and Montagu, South Africa.**

Wine Valley Safari runs daily guided wine tours of the Langeberg (Robertson, Montagu, Bonnievale, McGregor and Ashton), private and custom tours, picnics and a Cape Town day trip. Jason Lurie runs the web presence, built and looked after with a team of Grok Bots.

**Live:** <https://www.winevalleysafari.com>
- Book a tour: <https://www.winevalleysafari.com/book-a-wine-tour>
- Wine Advent Calendar 2026: <https://www.winevalleysafari.com/wine-advent-calendar-2026>

> **What this repo is, plainly.** The website is built in **Wix**, so most of it is a configured site, not code. What *is* code are the small tools written around it. This repo publishes those, and a short case study of the site. Nothing here is the site's content or customer data.

## What is here

| Path | What it is |
|---|---|
| [`tools/click-tracker/`](tools/click-tracker) | Answers "which pages make people click our Book button?". A Velo snippet logs each click (page, path, time) to a Wix CMS collection; a read-only Python script counts clicks per page over the last N days via the Wix Data REST API. Has tests. |
| [`quiz/`](quiz) | The visitor planner quiz engine: a question model plus deterministic recommendation and 1 to 7 day itinerary logic, with age and alcohol-free rules. Has tests. |
| [`docs/case-study.md`](docs/case-study.md) | The site, how it is run, and what the tools are for. |

## Run the tests

```bash
node --test quiz/tests/engine.test.js                          # Node 18+
python3 -m unittest discover -s tools/click-tracker/tests      # Python 3.9+, standard library only
```

## Tech stack

Wix (Studio and Classic editors) with Velo (page code, `wix-data`), the Wix Data REST API, Python 3 (standard library), plain JavaScript (Node's built-in test runner).

## Built with Grok

- **Grok Bot agents** wrote and maintain the code, tests and docs in this repo for [Jason Lurie](https://github.com/jasonblurie): the Book-click tracker and its weekly count, and the planner quiz engine.
- **Grok Bot agents also run the company day to day**, each with one job: one looks after the website, another asks for the weekly "what is working?" number (the click tracker's output), others handle guest email and quotes. That work happens outside this repo.
- The code here makes no calls to the Grok API; it is plain Velo, Python and JavaScript. The Grok part is the team that builds and runs it. Nothing is published or sent without the owner's approval.

Based in Montagu / Robertson, South Africa.

## Licence

MIT, see [LICENSE](LICENSE).
