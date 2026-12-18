# Strickland Digital Studios website

The company site for stricklanddigitalstudios.com. Plain HTML and one
stylesheet: no build step, no cookies, no analytics, nothing loaded from
another host.

- `index.html`: home, TallyBin, About and Contact
- `site.js`: plays the clip at the top of the home page, with a pause button
- `privacy.html`: privacy for this website and for email
- `style.css`: navy and blue from the studio logo; green only in the TallyBin panel

The header and footer are repeated in both pages, so change both.

## Check it

```bash
python3 tools/check_site.py
python3 -m http.server 8795 --bind 127.0.0.1
```

## Wording rules

- "Strickland Digital Studios", without "LLC", until Michigan approves it and
  the owner gives the exact legal name.
- TallyBin is "Coming soon". No dates, no public TestFlight link; the only
  route for testers is TallyBin's `beta.html`.
- No invented customers, quotes or numbers. The delivery example in About is
  marked as an example with made-up numbers.
- Saying we plan more apps is fine (owner's wording, December 18, 2026). Don't
  name or describe any product that hasn't been announced.

## Going live (not done; each step needs the owner's yes)

1. Push to a public GitHub repository and turn on GitHub Pages.
2. Set the custom domain in the repository's Pages settings.
3. The domain was bought through Google Workspace (it renews there) and is
   registered at Squarespace, so first check which of the two lets you edit
   its DNS records. Then replace only the website records: the four `A`
   records on the bare domain and the `www` `CNAME`. Leave the `MX`, SPF
   (`TXT`) and DKIM records alone; they run support@stricklanddigitalstudios.com.
4. Wait for the certificate, turn on "Enforce HTTPS", then send a test email
   in and out.

TallyBin's privacy, terms and support addresses on
dstricklandsds.github.io/tallybin-site are built into the app. Setting this
domain on this repository does not change them. Don't set a custom domain on
`tallybin-site`, or on a repository named `dstricklandsds.github.io`, without
checking those addresses first.
