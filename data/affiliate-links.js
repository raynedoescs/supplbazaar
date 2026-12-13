// OWNER: partner links shown on a check-in result from a score of 5 ("Explore your options").
// On 14 December 2026 the owner decided not to use Amazon Associates and to deal with supplement brands
// directly instead, so there are no links for now and that part of the result is hidden.
// To add a partner brand later: add 1–3 { label, url } entries under a nutrient's exact id, for example
//   "vitamin-d": [{ label: "Shop vitamin D from BrandName", url: "https://brand.example/vitamin-d" }]
// Links must be https. Never add a link for a test-first nutrient (see data/summary-rules.js).
// Save this file and redeploy. There is deliberately no browser admin panel.
(function (S) {
  "use strict";
  S.affiliate = {
    // Shown under any partner links, and on the Terms and How it works pages.
    disclosure: "When Supl links to a partner brand, Supl may earn from sales made through that link.",
    links: {}
  };
}(window.SUPL));
