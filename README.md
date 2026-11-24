# az-ho.me

Listing pages for homes on Andrew Marth's Seller Net pages (portal.andrewmarth.com), served by GitHub Pages.

- `index.html`: the home page (a short note; every real page is for one property).
- `listing.js` and `listing.css`: the listing template. Every listing page loads them.
- `123MAIN5.html` and `123main5.html`: one property's two pages, written by the portal API when an admin clicks
  **Create Listing Pages** on the seller page's Listing Settings card. Don't edit these by hand.
  - **ALL CAPS** is branded: Andrew is shown as the listing agent, in his colors.
  - **lowercase** is unbranded: no agent anywhere, in the generic blue palette.
  - Each page's `<html>` carries `data-seller-page` (and a `seller-page` meta tag): the PAGE ID of the Seller Net it
    belongs to. `listing.js` loads the home's details live from the portal API by the page's `data-slug`, from the
    seller page's Global Settings and Listing Settings (never a version's own settings).

Clone note: the two pages of a property differ only by case, which Windows and macOS can't hold side by side. Clone
with a sparse checkout that leaves them out:

```
git clone --no-checkout https://github.com/andrewmarth/az-ho.me.git
cd az-ho.me
git sparse-checkout set --no-cone "/*" "!/[0-9]*.html"
git checkout main
```
