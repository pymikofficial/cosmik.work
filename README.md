# cosmik.work

Personal site of Soumik Chatterjee, the AI trainer who builds. Founder of CosmikWork and AI RevOps Engineer at Floatbot. Ex-Accenture, CampK12, Teach For India.

Static site. Netlify runs `npm run build` on every deploy, which runs the copy check first, and serves the repo root. Every push to `main` deploys. Building before committing is not needed. Edit a page, a partial or a data file, then push. Repo files that are not part of the site, such as `scripts/`, `data/`, `partials/`, this README and `package.json`, return 404 on the live site through rules at the top of `_redirects`.

## Two lanes

The site has two lanes and nothing else is sold on it. Only the AI Local Buzz page and its Bengali version show prices (stamped from `data/local-buzz.json` and `BUZZ_TEXT` in `scripts/build.js`). No other page does.

- `/` (`index.html`). One line on Soumik, two doors, one line on how the lanes feed each other, one line of proof, then Contact with the Calendly button.
- `/ai-training` (`ai-training.html`). In-person AI bootcamps for companies. Formats, the 12 hands-on labs in four levels, teaching record, builds, testimonials, FAQ and contact. The old `/trainer` address redirects here.
- `https://ailocalbuzz.cosmik.work/` (`ai-local-buzz.html`). What a shop gets, what it costs, what the owner does and how to start, then the shops already online and the part for schools and colleges.
- `https://ailocalbuzz.cosmik.work/kolkata` (`ai-local-buzz-kolkata.html`). The Kolkata businesses, each with before, what was built, how AI helped and now.
- `https://ailocalbuzz.cosmik.work/campus` (`campus.html`). Schools and colleges, under AI Local Buzz. What Soumik looks after, the trust promises, the two plans with no amounts, and contact. A school or college is never described as a business on any page. `/schools` redirects here. Training for engineering colleges is mentioned here in words, with no link.
- `https://colleges.cosmik.work/` (`colleges.html`) and `https://colleges.cosmik.work/krm` (`krm.html`). The college lane, at its own address. The first page carries the 20 day, 100 hour AI and ML programme and the shorter Claude and OpenAI formats. The second is one proposal page, kept out of search. Both are whole pages in the notebook look, with `css/notebook.css` and `js/programme.js`. `scripts/build.js` does not stamp them and only checks that they link to nothing outside the lane.

The nav is AI Training, Business Growth, About, Contact and CV. Schools and colleges, Testimonials, Tools and the God Crew case study stay live and are linked from the footer. Each lane page ends with its own `#contact` section, so its Contact links stay on the page. On every other page they go to `/#contact`. That is set per page with `ownContact` in `scripts/build.js`. The AI Local Buzz pages have a nav of their own. Dark is the default theme, and the toggle keeps a visitor's choice of light. `_redirects` sends /contact, /contact.html and the retired workflows paths to `/#contact`. The privacy page keeps its address, the Chrome Web Store links to it.

## The Business Growth address

Business Growth is the second door on the homepage, for businesses of any size in any country. It lives at `https://growth.cosmik.work/` (`growth.html`), a domain alias on this same Netlify project, with host rules in `_redirects`, its own `partials/nav-growth.html` and `partials/footer-growth.html`, its own structured data (`GROWTHLD` in `scripts/build.js`), `css/growth.css`, `robots-growth.txt` and `sitemap-growth.xml`. The page shows no price and does not name the tools used. `scripts/build.js` stops the build if the page links to another lane. AI Local Buzz stays at its own address as the Kolkata shops part of this lane, linked from the homepage and the footer.

## The AI Local Buzz address

AI Local Buzz has its own address, so a shop owner who opens it does not run into the training or contract work. `ailocalbuzz.cosmik.work` is a domain alias on this same Netlify project, and the host rules near the top of `_redirects` decide what it serves. It has five pages, `/`, `/bn`, `/kolkata`, `/campus` and `/campus/bn`. Any other path there goes to `/`. The old addresses on `cosmik.work`, such as `/ai-local-buzz` and `/campus`, redirect to it.

The five pages use `partials/nav-buzz.html` and `partials/footer-buzz.html`, their own structured data (`BUZZLD` in `scripts/build.js`), `robots-ailocalbuzz.txt` and `sitemap-ailocalbuzz.xml`. `scripts/build.js` stops the build if one of them links to another lane, LinkedIn, Calendly or GitHub.

Host rules do not run on a deploy preview, so look at the pages there under `/ai-local-buzz`, `/kolkata`, `/bn` and `/campus`. To test the rules, run `npm run serve` and send the host by hand, `curl -H 'Host: ailocalbuzz.cosmik.work' http://localhost:8080/bn`.

## Adding a business to AI Local Buzz

1. Add a 800 by 1000 `.webp` photo to `img/local-buzz/`.
2. Copy one `<li class="biz">` block in `ai-local-buzz-kolkata.html` and fill in Before, Built, How AI helped and Now. Add the business to the `ItemList` in the page head too.
3. Add the shop to `shops` in `data/local-buzz.json`, in the same order as the page. That one list drives the count and the bar on the Kolkata page. The price range lives there too. Then raise the count in the Kolkata page descriptions, its share image, its `ItemList` and `llms.txt` by hand.
4. Use only what the owner has agreed to show.

## Adding a place to AI Local Buzz

A place is a flat file in the repo root, `ai-local-buzz-<place>.html`, served at `https://ailocalbuzz.cosmik.work/<place>`. Copy the Kolkata page, add the `_redirects` lines for the new place, including its host rule, add the path to `OWN` in `scripts/build.js`, add the file to `PAGES` in `scripts/build.js` and to `FILES` and `PHONE_ALLOWED` in `scripts/check-copy.js`, add a link under Shops already online on the first page, and add the address to `sitemap-ailocalbuzz.xml`.

## Bengali pages

`/bn` (`ai-local-buzz-bn.html`) and `/campus/bn` (`campus-bn.html`) are Bengali copies of the two pages that shop owners and school trustees read. Only the page body is in Bengali, and the switch in the top bar leads to the same page in the other language. A change to the English page, including the count, must be made in the Bengali copy too.

## Commands

- `npm run build`: stamps `partials/` into every page and renders `data/*.json` into Shipped and Workflow Log. Netlify runs this on deploy. Run it locally only to preview changes.
- `npm run check`: copy linter for the house rules (no em or en dashes, semicolons, colons in prose, contractions, first or second person, US spellings, exclamation marks, phone numbers outside the homepage Hero and the Contact section of the four lane pages, or retired terms). Netlify runs it before every build, so a failing check stops the deploy.
- `npm run serve`: local preview at http://localhost:8080 with extensionless URLs and `_redirects` rules. Run `npm run build` first so the preview matches what Netlify will publish.

## Adding a tool

Add one entry to `data/tools.json` (`name`, `date` as YYYY-MM-DD, `problem`, `line`, `link`, `era`, optional `flagship`), run `npm run check`, and push. Netlify renders it on the Shipped page and the Workflow Log on the next deploy. A library entry's `users` figure, the public Chrome Web Store count, is shown on both pages, so update it in one place.

## CV

`scripts/cv.py` builds the two-page `assets/docs/soumik-chatterjee-cv.pdf` with ReportLab (`python3 scripts/cv.py`). After a rebuild, bump the `?v=` key on every CV link (`partials/nav.html` and the CV button on About) so browsers fetch the new file.

## Share images

Each lane page has its own 1200 by 630 share image in `img/`, named `og-home-v2.jpg`, `og-ai-training.jpg`, `og-ai-local-buzz-v2.jpg`, `og-ai-local-buzz-kolkata.jpg`, `og-campus.jpg` and `og-colleges-v2.jpg`. Remake them when a headline or the count changes.

## Security policy

`_headers` sends a Content-Security-Policy that allows no inline style and no inline script, apart from the small theme script in the head of every page, which it allows by hash. So styles go in `css/`, scripts go in `js/`, and no page carries a `style="..."` attribute. `scripts/build.js` checks this on every build and stops the deploy if a page drifts. After a change to `css/style.css` or `js/nav.js`, bump the `?v=` key on its link in every page. `/.well-known/security.txt` gives the contact for reporting a problem, and its Expires date needs moving forward once a year.
