/*
 * Site settings — edit this file to turn features on.
 * Nothing here is secret: it is published with the site.
 */
window.SITE_CONFIG = {
  /** GitHub repository that receives feedback (owner/name). */
  repo: "PhillipQA/solar-wire-calculator",

  feedback: {
    /** Visitors can open a GitHub issue with their message filled in. */
    issues: true,
    /**
     * Public comment thread under the Feedback tab, powered by giscus (GitHub Discussions).
     * 1. Repo Settings → Features → tick Discussions.
     * 2. Install the giscus app: https://github.com/apps/giscus
     * 3. Go to https://giscus.app, enter the repo, pick a category, copy the two IDs below.
     */
    giscus: {
      enabled: false,
      repo: "PhillipQA/solar-wire-calculator",
      repoId: "",        // e.g. "R_kgDO..."
      category: "Announcements",
      categoryId: ""     // e.g. "DIC_kwDO..."
    }
  },

  ads: {
    /**
     * Google AdSense. Needs an approved AdSense account, and in practice a custom domain:
     * AdSense generally does not approve *.github.io addresses. See README → "Ads".
     */
    enabled: false,
    client: "",          // your publisher ID, e.g. "ca-pub-1234567890123456"
    autoAds: false,      // let Google place ads automatically
    /** Ad unit IDs (data-ad-slot) for the three fixed places. Leave "" to skip one. */
    slots: { top: "", summary: "", footer: "" },
    /** Ads only load on these hostnames (add your custom domain). */
    hosts: ["phillipqa.github.io"]
  },

  /** "Support this tool" box in the footer. Leave a field "" to hide it. */
  support: {
    message: "Free to use. If it helped with your build, you can buy me a coffee.",
    kofi: "",            // full https:// link
    buymeacoffee: "",    // full https:// link
    paypal: "",          // full https:// link
    gcash: ""            // GCash number or name, shown as text
  }
};
