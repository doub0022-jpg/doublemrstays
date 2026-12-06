# Browser smoke tests

The Playwright suite exercises the public customer journey in demo mode:

- Homepage navigation and concierge entry points.
- Saving a listing and finding it in the saved collection.
- Comparing a listing.
- Saving a trip-planning draft in local browser storage.
- Checking the homepage at a 390px mobile viewport for horizontal overflow.

Run locally with:

```bash
npx playwright install chromium
npm run test:e2e
```
