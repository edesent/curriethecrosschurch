// Facebook Messages — per-church configuration.
// Shipped with Westview Baptist Church's values as a working example.
// Replace every field for the church you're installing on.

export const facebookMessagesConfig = {
  // The site's read key (starts with "fbm_"). Eli mints it together with the
  // pastor's connect link. It only reads the public videos of the Page the
  // church connected, so it is safe in page code. Set it as the
  // NEXT_PUBLIC_FACEBOOK_MESSAGES_KEY environment variable on the site's
  // Vercel project, or paste it here in place of the empty string.
  key: process.env.NEXT_PUBLIC_FACEBOOK_MESSAGES_KEY ?? "fbm_eyJzIjoiY3VycmlldGhlY3Jvc3NjaHVyY2gub3JnIn0.6oqA_XT9eOMiKwABftiDsAKn",

  // Public link to the church's Facebook Page. Used by the "See more on
  // Facebook" button and shown on its own until the pastor has connected.
  facebookUrl: "https://www.facebook.com/profile.php?id=61553378697644",

  // How many recent messages to show in the grid (up to 30).
  limit: 12,

  // How past live streams are titled:
  //   "auto"     the stream's own Facebook title, unless every stream has the
  //              same one (or none), in which case its date: "Sunday, December 20, 2026"
  //   "date"     always the date
  //   "facebook" always the Facebook title
  streamTitles: "auto" as "auto" | "date" | "facebook",

  // The church's time zone, so a Sunday-morning stream is dated Sunday.
  timeZone: "America/Detroit",

  // Copy shown above the player while the church is live.
  liveHeading: "We're Live Right Now",
  liveSubtext: "Join the service in progress — grab a Bible and worship with us.",

  // Heading above the grid of recent messages.
  recentEyebrow: "Watch Online",
  recentHeading: "Recent Messages",

  // Where the feed comes from. Leave this alone.
  feedUrl: process.env.FACEBOOK_MESSAGES_FEED_URL ?? "https://www.elijahdesent.com/api/facebook-messages/feed",
};
