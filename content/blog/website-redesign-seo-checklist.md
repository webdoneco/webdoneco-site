---
title: Website redesign SEO checklist and redirect map
slug: website-redesign-seo-checklist
date: 2027-01-01
author: WebDone Co. Team
category: Technical SEO
excerpt: Keep useful journeys working when a website moves. Download a redirect map, decide what to do with retired pages and test the launch.
image: assets/studio/blog-v1/redirects.webp
alt: Two interlocking links on a dark background
cover: Site migration
theme: search
topics: migration SEO redirects 301 404 site move redesign template CSV
prompt: We’re changing URLs
section: build-a-redirect-map
step: Start with an old address that has earned a link or a lead. Decide what a visitor following it today needs to find.
brief: seo
action: Explore technical SEO
destination: /seo-services
tasks: Export old addresses and mark enquiry pages | Decide which URLs to keep, move or retire | Test old links and final destinations | Check canonicals, robots and the sitemap | Test the enquiry route from a real old link | Schedule a review of missed URLs after launch
---
A customer opens an old quote and follows a link to your fitted kitchen service. The new website loads, but they land on the homepage. The site looks fine. The customer has lost the one thing they came for.

Before launch, give each important old address a destination and a test. The most useful starting point is the list of pages people already reach from emails, bookmarks and other websites.

## Build a redirect map

[Download the redirect map template (CSV)](/assets/resources/redirect-map-v1.csv). It opens in a spreadsheet and includes four example rows. Replace the examples before sharing it with your developer.

Use one row for each old URL. Add the page’s purpose, the action you want, the expected HTTP status, the final address and the name of the person who will check it. Leave the observed result blank until someone tests the link.

Combine your current sitemap, existing redirects and landing page reports with links from old campaigns. Add PDFs and product URLs that partners link to directly. If two addresses lead to different pages, keep both rows until you know why.

## Keep, move or retire

Consider a fictional kitchen studio with four old URLs.

- **Keep.** The fitting service still lives at `/installation`. Keep that address and check that it returns 200 with the right content.
- **Move.** The former `/our-kitchens` page is now `/kitchens`. A permanent 301 redirect should take a visitor straight to the new page.
- **Merge.** The old oak range is now a section on the wooden kitchens page. Check that the destination actually explains the oak range before redirecting there.
- **Retire.** A showroom evening has ended and there is no equivalent event. A useful 404 page can offer upcoming events or contact details while the server returns the correct missing-page status.

Google’s [site migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) explains how to plan a move and avoid sending unrelated old pages to the homepage.

## Find the links you can fix yourself

Change links in your navigation, articles, product descriptions and transactional emails to point to the final destination. This keeps a visitor from travelling through old redirects every time they click. Keep relevant redirects in place for bookmarks and external references.

When a partner has a useful link to an old guide, send their editor the current address and the location of the outdated link. Give them a simple way to check the replacement.

## Test the actual response

Open the Network panel in a browser, preserve the log and load an old link in a fresh tab. Read the first document request and the final one. The first request shows whether the original address redirected correctly.

For a moved page, look for a single permanent redirect followed by a 200 response. Read the heading and check the primary action. For a retired page, confirm the server returns a 404 or 410. Test a made-up path inside a subfolder too.

Take an old address from your most valuable campaign and try it on a phone. Follow it all the way to the [enquiry form and inbox](/blog/contact-form-testing-checklist). A correct redirect has little value if the new form sends the request to the wrong team.

## Check search signals

On the live domain, inspect a service, a category and an article. Check the canonical link, page title, main heading and any indexing restrictions. A temporary preview restriction can easily survive launch.

Open your [XML sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). Check that its addresses are the final public URLs you want indexed. Spot-check the markup with our [on-page SEO checker](/free-tools#seo-check).

## Review the first week

Record the launch date and keep the old map. Review missing requests with real visitors or referring pages first. Fix links you control and add a redirect only when the destination serves the same need. Recheck important pages as search engines revisit them.

If you need a second pair of eyes, [request a free basic SEO audit](/free-seo-audit) and include an old address and its replacement.
