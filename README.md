# cosmik.work

Personal site of Soumik Chatterjee, the AI trainer who builds. Founder of CosmikWork and AI RevOps Engineer at Floatbot. Ex-Accenture, CampK12, Teach For India.

Static site. Netlify runs `npm run build` on every deploy, which runs the copy check first, and serves the repo root. Every push to `main` deploys. Building before committing is not needed. Edit a page, a partial or a data file, then push. Repo files that are not part of the site, such as `scripts/`, `data/`, `partials/`, this README and `package.json`, return 404 on the live site through rules at the top of `_redirects`.

## Two lanes

The site has two lanes and nothing else is sold on it. No page shows a price.

- `/` (`index.html`). One line on Soumik, two doors, one line on how the lanes feed each other, one line of proof, then Contact with the Calendly button.
- `/ai-training` (`ai-training.html`). In-person AI bootcamps for companies. Formats, the 12 hands-on labs in four levels, teaching record, builds, testimonials, FAQ and contact. The old `/trainer` address redirects here.
- `https://growth.cosmik.work/` (`growth.html`). Business Growth. What Soumik does in three steps, one card for every business he works with or has worked with, what a business gets, how it works, who does the work and contact.
- `/campus` (`campus.html`) and `/campus/bn` (`campus-bn.html`). Schools and colleges, in English and Bengali. What Soumik looks after, the trust promises, the two plans with no amounts, and contact. A school or college is never described as a business on any page. `/schools` redirects here. Training for engineering colleges is mentioned here in words, with no link. The page has its own nav and footer (`partials/nav-campus.html` and `partials/footer-campus.html`) and its own structured data (`CAMPUSLD` in `scripts/build.js`), and the build stops if it links to another lane.
- `https://colleges.cosmik.work/` (`colleges.html`). AI in the Room for colleges, the training lane for universities, at its own address. It carries the two sizes, 37 and 100 hours, the reasons for teaching in person only, two live demos, the topics and a sample report. No fee and no day by day plan is shown, both go to the university after the first talk. It is a whole page in the notebook look, with `css/notebook.css` and `js/college.js`. `scripts/build.js` does not stamp it and only checks that it links to nothing outside the lane. The old `/krm` address leads here.
- `/card` (`card.html`). The page behind the QR on Soumik's metal visiting card. Save contact, WhatsApp, call, email and book a call, then one box for anyone who wants a steel card for a business, then one line to each lane. That box opens WhatsApp with a line that says so, which tells a card lead apart from the rest. It is a whole page with its own `css/card.css`, with no stamped nav or footer, and it stays out of search. Save contact gives the phone `soumik-chatterjee.vcf`, so a new number or email is changed there as well as on the page. The address is engraved on steel cards, so it is never removed or renamed.

The nav is Business Growth, AI Training, About, Contact and CV. Business Growth comes first in the nav and on the homepage, since 2 Jan 2027, because people look at the left side first and it is the priority lane. Schools and colleges, Testimonials, Tools and the God Crew case study stay live and are linked from the footer. Each lane page ends with its own `#contact` section, so its Contact links stay on the page. On every other page they go to `/#contact`. That is set per page with `ownContact` in `scripts/build.js`. Business Growth and the page for schools and colleges have a nav of their own. Dark is the default theme, and the toggle keeps a visitor's choice of light. `_redirects` sends /contact, /contact.html and the retired workflows paths to `/#contact`. The privacy page keeps its address, the Chrome Web Store links to it.

## The Business Growth address

Business Growth is the first door on the homepage, for businesses of any size in any country. It lives at `https://growth.cosmik.work/` (`growth.html`), a domain alias on this same Netlify project, with host rules in `_redirects`, its own `partials/nav-growth.html` and `partials/footer-growth.html`, its own structured data (`GROWTHLD` in `scripts/build.js`), `css/growth.css`, `robots-growth.txt` and `sitemap-growth.xml`. The page shows no price and does not name the tools used. It does not use the word AI or the word local either, since some clients are not at ease with AI and the lane is not only for small shops. The one exception is a business's own name, which is shown the way the business writes it. `scripts/build.js` stops the build if the page uses either word anywhere else or links to another lane.

Host rules do not run on a deploy preview. To test them, run `npm run serve` and send the host by hand, `curl -H 'Host: growth.cosmik.work' http://localhost:8080/`.

AI Local Buzz was the earlier name for the Kolkata shops. It was folded into Business Growth on 1 Jan 2027, with no target count. The name is not used on any page. Its old address, `ailocalbuzz.cosmik.work`, is kept as a domain alias only so that old links land on Business Growth, through the rules near the top of `_redirects`.

## Adding a business

Every business Soumik works with or has worked with is one entry in `data/businesses.json`. That one list drives the cards, the count in the heading and the split between working now and worked with on the Business Growth page, the count on the first door of the homepage, and the count on the CV.

An entry can show one picture, open to see without a click, such as the steel visiting card made for that business. `pic` in the entry names two files in `/img`, `<src>-640.webp` and `<src>-1200.webp`, both 3 wide to 2 high, and an `alt` that says what the picture shows. A picture on this site leaves out an owner's name and number unless the owner has already put them on a public page.

1. Add the business at the top of `businesses`. The ones he works with now come first, newest on top, and the finished ones come after them. The build stops if a finished one stands above a running one.
2. Fill in `id`, `name`, `kind` (what the business is, in two or three plain words), `place` and `did` (one or two short sentences on the work). Add `facts` where there are figures, each with `n` for the figure and `t` for what it counts, and `link` where there is a public page to show.
3. Set `status` to `now` while the work is going on, with `since` as the month it started, written as `YYYY-MM`. When the work ends, change `status` to `done`, replace `since` with `when`, the year, and move the entry below the ones still running.
4. A business that has not agreed to be named gets `"private": true` and no `name`. Its card then shows what it is and where. This repo is public, so such a name stays out of every file here.
5. Run `npm run build`, then `python3 scripts/cv.py` so the CV carries the new count, and push.

The count also sits in the About section on LinkedIn, which is changed by hand.

## Bengali page

`/campus/bn` (`campus-bn.html`) is the Bengali copy of the page for schools and colleges, the one trustees read. Only the page body is in Bengali, and the switch in the top bar leads to the same page in the other language. A change to the English page must be made in the Bengali copy too.

## Commands

- `npm run build`: stamps `partials/` into every page and renders `data/*.json` into Business Growth, the homepage, Shipped and Workflow Log. Netlify runs this on deploy. Run it locally only to preview changes.
- `npm run check`: copy linter for the house rules (no em or en dashes, semicolons, colons in prose, contractions, first or second person, US spellings, exclamation marks, phone numbers outside the homepage Hero, the Contact section of the four lane pages and the contact card page, or retired terms). Netlify runs it before every build, so a failing check stops the deploy.
- `npm run serve`: local preview at http://localhost:8080 with extensionless URLs and `_redirects` rules. Run `npm run build` first so the preview matches what Netlify will publish.

## Adding a tool

Add one entry to `data/tools.json` (`name`, `date` as YYYY-MM-DD, `problem`, `line`, `link`, `era`, optional `flagship`), run `npm run check`, and push. Netlify renders it on the Shipped page and the Workflow Log on the next deploy. A library entry's `users` figure, the public Chrome Web Store count, is shown on both pages, so update it in one place. The total for the two extensions is also written in the heading on Shipped, on AI Training, in `llms.txt` and in `scripts/cv.py`, and it is the sum of the two `users` figures. The TriageOps test count is on AI Training, in `llms.txt` and in `scripts/cv.py`. Change every one of them in the same push, and then the GitHub profile, the TriageOps repo description and LinkedIn, which show them too.

## CV

`scripts/cv.py` builds the two-page `assets/docs/soumik-chatterjee-cv.pdf` with ReportLab (`python3 scripts/cv.py`). After a rebuild, bump the `?v=` key on every CV link (`partials/nav.html` and the CV button on About) so browsers fetch the new file.

## Share images

Each lane page has its own 1200 by 630 share image in `img/`, named `og-home-v2.jpg`, `og-ai-training.jpg`, `og-growth.jpg`, `og-campus-v2.jpg` and `og-colleges-v3.jpg`. Remake them when a headline changes. `/card` has `og-card.jpg`, a picture of the steel card, so a shared link shows the card.

## Security policy

`_headers` sends a Content-Security-Policy that allows no inline style and no inline script, apart from the small theme script in the head of every page, which it allows by hash. So styles go in `css/`, scripts go in `js/`, and no page carries a `style="..."` attribute. `scripts/build.js` checks this on every build and stops the deploy if a page drifts. After a change to `css/style.css` or `js/nav.js`, bump the `?v=` key on its link in every page. `/.well-known/security.txt` gives the contact for reporting a problem, and its Expires date needs moving forward once a year.
