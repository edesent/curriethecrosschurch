import { facebookMessagesConfig as config } from "./config";

export interface FacebookMessage {
  id: string;
  title: string;
  description: string;
  /** ISO time it was posted. */
  published: string;
  /** The small line above the title: the date, or "Morning Service · 10:02 AM" when the date is the title. */
  date: string;
  /** "45 min", or "" when Facebook gives no length. */
  duration: string;
  /** The video's page on Facebook. */
  url: string;
  thumbnail: string | null;
  /** True for a finished live broadcast. */
  wasLive: boolean;
  /** False when Facebook won't play it on another website (usually copyrighted music). The card opens Facebook instead. */
  embeddable: boolean;
}

export interface FacebookLive {
  id: string;
  title: string;
  url: string;
}

export interface FacebookMessages {
  /** "ok" once the pastor has connected the Page and Facebook answered. */
  status: "ok" | "not-connected" | "reconnect" | "no-key" | "unavailable";
  live: FacebookLive | null;
  messages: FacebookMessage[];
}

interface RawFeed {
  connected?: boolean;
  reason?: string;
  live?: FacebookLive | null;
  videos?: Array<Omit<FacebookMessage, "date" | "duration" | "embeddable"> & { length: number | null; embeddable?: boolean }>;
}

export function feedAddress() {
  return `${config.feedUrl}?key=${encodeURIComponent(config.key)}&limit=${config.limit}`;
}

/** Facebook's own player for one video, by the video's Facebook address. */
export function playerSrc(videoUrl: string, autoplay = true) {
  const params = new URLSearchParams({
    href: videoUrl,
    show_text: "false",
    width: "1280",
    autoplay: autoplay ? "true" : "false",
    allowfullscreen: "true",
  });
  return `https://www.facebook.com/plugins/video.php?${params}`;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: config.timeZone,
  });
}

/** "10:02 AM" in the church's time zone. */
function formatTime(iso: string) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: config.timeZone });
}

/** First line of a post, shortened. */
function firstLine(text: string) {
  const line = text.split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? "";
  return line.length > 90 ? `${line.slice(0, 87).trimEnd()}…` : line;
}

// Most churches go live without typing a title, and the post text is the same
// announcement every week. So an untitled stream is titled with its date,
// "Sunday, December 20, 2026", and labeled "Morning Service · 10:02 AM".
function streamTitle(iso: string) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: config.timeZone,
  });
}

function streamLabel(iso: string) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  const hour = Number(d.toLocaleTimeString("en-US", { hour: "numeric", hourCycle: "h23", timeZone: config.timeZone }).replace(/\D/g, ""));
  const part = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  return `${part} Service · ${formatTime(iso)}`;
}

function formatDuration(seconds: number | null) {
  if (!seconds) return "";
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} hr ${rest} min` : `${Math.floor(minutes / 60)} hr`;
}

type RawVideo = NonNullable<RawFeed["videos"]>[number];

function titled(videos: RawVideo[]): FacebookMessage[] {
  // Streaming software often stamps the same title on every broadcast
  // ("Join us every Sunday…"). A title that repeats says nothing, so it
  // counts as untitled.
  const uses = new Map<string, number>();
  for (const v of videos) if (v.title) uses.set(v.title, (uses.get(v.title) ?? 0) + 1);

  return videos.map(({ length, ...video }) => {
    const own =
      config.streamTitles === "date" && video.wasLive
        ? ""
        : config.streamTitles === "auto" && video.wasLive && (uses.get(video.title) ?? 0) > 1
          ? ""
          : video.title;
    // A stream with no title of its own: its date is the title.
    const dated = !own && video.wasLive;
    return {
      ...video,
      embeddable: video.embeddable !== false,
      title: own || (dated ? streamTitle(video.published) : firstLine(video.description)) || "Message",
      date: dated
        ? streamLabel(video.published)
        : [formatDate(video.published), video.wasLive ? formatTime(video.published) : ""].filter(Boolean).join(" · "),
      duration: formatDuration(length),
    };
  });
}

// Reads the church's live and recent Facebook videos. Checked once a minute,
// so a stream that just started shows up quickly. Never throws: the page
// renders its fallback when Facebook or the feed can't be reached.
export async function getFacebookMessages(): Promise<FacebookMessages> {
  const empty = (status: FacebookMessages["status"]): FacebookMessages => ({ status, live: null, messages: [] });
  if (!config.key) return empty("no-key");

  try {
    const response = await fetch(feedAddress(), { next: { revalidate: 60 } });
    if (!response.ok) return empty("unavailable");
    const feed = (await response.json()) as RawFeed;
    if (!feed.connected) return empty(feed.reason === "reconnect" ? "reconnect" : "not-connected");

    return {
      status: "ok",
      live: feed.live ? { id: feed.live.id, title: feed.live.title, url: feed.live.url } : null,
      messages: titled(feed.videos ?? []),
    };
  } catch {
    return empty("unavailable");
  }
}
