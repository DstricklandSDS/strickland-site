# Strickland Digital Studios website

The company site for stricklanddigitalstudios.com. Plain HTML and one
stylesheet: no build step, no cookies, no analytics, nothing loaded from
another host.

- `index.html`: home, TallyBin, CommandCenter, SupportDesk, About and Contact
- `tallybin.html`: a short overview of TallyBin; the full site is `tallybin-site`.
  It repeats the plan prices and limits, so change both sites together
- `command-center.html`: CommandCenter, in development
- `support-desk.html`: SupportDesk, in development. Its pictures and clips come from
  `support-desk/app/tool/capture.sh`
- `site.js`: plays the clips while they are on screen, each with a pause button
- `privacy.html`: privacy for this website and for email
- `404.html`: shown for any address that doesn't exist; its links start with `/`
- `sitemap.xml`: the pages for search engines; add new pages here
- `style.css`: navy and blue from the studio logo; green only in the TallyBin panel,
  brighter blue only in the CommandCenter panel

The header and footer are repeated in all six pages, so change each one.

## Check it

```bash
python3 tools/check_site.py
python3 -m http.server 8795 --bind 127.0.0.1
```

## Wording rules

- The legal name is "Strickland Digital Studios LLC" (approved by Michigan on
  Dec 23, 2026): use it in copyright lines and the privacy contact. Brand mentions stay "Strickland Digital Studios".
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
- SupportDesk was cleared for this site by the owner on December 19, 2026.
  Always say it is in development, with no price and no date. Its screens use
  made-up businesses, and the page has to say so.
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
