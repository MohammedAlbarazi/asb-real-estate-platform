# ASB Real Estate

[Explore in Arabic](https://asb-aqar.com/ar) · [Explore in English](https://asb-aqar.com/en)

This is a standalone source edition of a bilingual real estate platform. ASB helps people in Jeddah browse properties, describe what they want to buy, or offer a property for marketing. The site opens in Arabic and supports English throughout the public experience.

![Arabic homepage of the live ASB site](docs/ar.png)

## A walkthrough for reviewers

1. Open the [property catalogue](https://asb-aqar.com/en/properties) and choose a listing. The gallery connects each image to its listing so visitors can go from browsing to an enquiry.
2. Switch languages and compare navigation, text alignment and reading direction.
3. Compare the [buyer](https://asb-aqar.com/en/buy) and [seller](https://asb-aqar.com/en/sell) forms. Buyers can describe their search. Sellers can start with just their name, phone number and property type.

## Engineering decisions

**Designing for two reading directions.** The page sets language and direction together. Shared components use logical spacing so the same layout works from either edge of the screen.

**Handling local phone formats.** The forms normalize Arabic digits and Saudi phone formats before validation so visitors can use the keyboard they already have open.

**Keeping galleries lightweight.** The homepage uses smaller image variants and defers offscreen images. Visitors can browse a collection without downloading every full-size poster up front.

Built with Next.js, React, TypeScript and Tailwind CSS.

## From enquiry to listing

A seller may submit documents that should never appear in a public gallery. The dashboard lets staff review the enquiry and create a separate marketing listing. Publishing that listing leaves the original attachments private.

```mermaid
flowchart LR
  Forms[Buyer and seller forms] --> Leads[Private enquiries]
  Leads --> Staff[Staff review]
  Staff --> Draft[Separate listing draft]
  Draft -->|Publish| Gallery[Public catalogue]
```

| Explore the code | Design choice |
| --- | --- |
| [Form handling](app/actions/forms.ts) | Validate submissions on the server and bind each challenge to its form and hostname. |
| [Storage](lib/storage.ts) | Check file signatures and separate seller documents from listing images in R2. |
| [Admin access](lib/auth.ts) | Check access on the server and revoke sessions when account access changes. |
| [Activity history](lib/activity.ts) | Record operation starts and outcomes so interrupted changes remain visible. |
| [Data layer](lib/db.ts) | Use Prisma with SQLite locally and Cloudflare D1 on Workers. |

## Run locally

Use Node.js 22 and npm. Copy [.env.example](.env.example) to `.env` in a fresh checkout, then run

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [Arabic](http://localhost:3000/ar) or [English](http://localhost:3000/en). The catalogue starts empty. The copy uses placeholder contact details and omits company photos, listing data, partner artwork and deployment settings.

For local admin access, choose a username and use `npm run admin:hash -- "<local-only-password>"` to generate the initial hash. Put both values in `.env` and visit `/admin/login`. Use a disposable local password because the shell may retain the argument.

Forms require your own Turnstile key pair and allowed hostnames. Uploads require an R2 binding. The deployed architecture uses OpenNext with Workers bindings named `DB`, `UPLOADS` and `FORM_BURST`. Plain Next.js development uses SQLite.

## Verification

The admin suite uses Python to create an isolated SQLite database. The Turnstile suite mocks external verification.

```sh
npm run verify
node --test tests/admin-access.test.cjs tests/turnstile.test.cjs
npm run build
```
