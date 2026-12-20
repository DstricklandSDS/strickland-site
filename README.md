# Strickland Digital Studios website

The company site for stricklanddigitalstudios.com. Plain HTML and one
stylesheet: no build step, no cookies, no analytics, nothing loaded from
another host.

- `index.html`: home, TallyBin, CommandCenter, Custom Solutions, About and Contact
- `tallybin.html`: a short overview of TallyBin; the full site is `tallybin-site`.
  It repeats the plan prices and limits, so change both sites together
- `command-center.html`: CommandCenter, in development
- `custom-solutions.html`: software built for one business. Requests arrive by email
- `sample-dashboard.html`, `.css`, `.js`: the live sample for Custom Solutions. It
  has its own header, footer and styles. The business is made up and the page has to
  say so; nothing is saved or sent. The assistant uses set rules, not AI, and says so.
  **My version** opens an email with the visitor's choices filled in, and the cost
  estimate uses only the numbers they type. Visitors can show their own logo: the picture
  is shrunk in the browser and never uploaded. Quotes and the end-of-day report
  print on their own (Print or save as PDF), and their Email buttons open the
  visitor's own email app. A link can open one screen or story: `?show=eod` (any screen's
  name, such as `quote`) or `?story=slow` (also `mess`, `bills`, `ahead`, `all`). Quote
  prices follow the sample's own price book (labor rate, parts markup, trip fee by area,
  timing and Standard/Better/Best); these are made-up numbers, not ours.
- `sample-front-desk.html`, `.css`, `.js`: the second live sample, a made-up business
  with a front desk (salon, pet groomer or device repair). It uses `sample-dashboard.css`
  plus its own small stylesheet, and has the same iPhone/iPad switch. `?show=eod` (or
  `today`, `book`, `register`) opens one screen.
- `site.js`: plays the clip at the top of the home page, with a pause button
- `privacy.html`: privacy for this website and for email
- `404.html`: shown for any address that doesn't exist; its links start with `/`
- `sitemap.xml`: the pages for search engines; add new pages here
- `style.css`: navy and blue from the studio logo; green only in the TallyBin panel,
  brighter blue only in the CommandCenter panel

The header and footer are repeated in every page except the live sample, so change each one.

## Check it

```bash
python3 tools/check_site.py
python3 -m http.server 8795 --bind 127.0.0.1
```

## iPhone and iPad demos

Every demo of TallyBin, CommandCenter and Custom Solutions shows both an iPhone
and an iPad version, with the same switch above it. A new demo needs both
pictures of the same screen and data: wrap them in `<div class="demo">` like the
others and load `site.js`. Phones start on iPhone, everything else on iPad.
iPhone pictures are 660 by 1434 and TallyBin iPad pictures 1376 by 1032, with the
clock at 9:41. The live sample has its own switch, which shows the working sample
at either size and keeps what the visitor was doing.

## Wording rules

- "Strickland Digital Studios", without "LLC", until Michigan approves it and
  the owner gives the exact legal name.
- TallyBin is "Coming soon". No dates, no public TestFlight link; the only
  route for testers is TallyBin's `beta.html`.
- No invented customers, quotes or numbers. The delivery example in About is
  marked as an example with made-up numbers.
- CommandCenter was cleared for this site by the owner on December 18,
  2026. Always say it is in development. No price, no date, and nothing that
  suggests people can use it yet. Testers apply by email from its
  "Help test CommandCenter" section and the owner vets every request; always
  say that no testing start date has been set. Its screenshots are a demo with a made-up
  business, and the page has to say so.
- Custom Solutions takes requests only. Show no prices until the owner approves
  them, set no start date, and never suggest past projects or customers. Its
  examples are labeled as examples.
- Don't name or describe any other product that hasn't been announced.

## How it is hosted

Live since December 18, 2026 on GitHub Pages, from the `main` branch. Pushing
to `main` publishes the change, usually within a few minutes. `CNAME` holds
the domain name; deleting it disconnects the domain.

The domain is registered at Squarespace and renews through Google Workspace.
Its DNS records are edited at Squarespace (Domains, then DNS Settings):

- **Website:** four `A` records on `@`, 185.199.108.153 to 185.199.111.153, and
  a `www` `CNAME` to dstricklandsds.github.io.
- **Email, leave alone:** the `MX` record, the SPF and DKIM `TXT` records, and
  the `_dmarc` `TXT` record. They run support@stricklanddigitalstudios.com.

If this site is ever turned off, remove the website records first, so nobody
else can use the domain on GitHub Pages.

TallyBin's privacy, terms and support addresses on
dstricklandsds.github.io/tallybin-site are built into the app. Don't set a
custom domain on `tallybin-site`, or on a repository named
`dstricklandsds.github.io`, without checking those addresses first.
