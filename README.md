# IBANdesk

Public static site for IBANdesk, an independent corporate account and EMI onboarding desk operated by T-Knights Consulting Ltd (HE 369898, Limassol, Cyprus).

This repository is the GitHub Pages source. Publish from the `main` branch, folder `/`.

## Preview

Until a custom domain is approved, the preview address is:

https://christostaliadoros-tknights.github.io/ibandesk/

Do not add a `CNAME` file, and do not point `ibandesk.com` at this site, until the owner approves the preview.

## Enquiry form

The form does not post to a server. It validates the business profile in the browser and opens an email to `hello@ibandesk.com`. The visitor must send that email. A mailbox for `hello@ibandesk.com` must be able to receive mail.

## Local preview

```bash
python3 -m http.server 4173
```

Then open http://127.0.0.1:4173/.
