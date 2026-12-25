import { facebookMessagesConfig as config } from "./config";
import { feedAddress, getFacebookMessages, playerSrc } from "./lib";
import { LiveWatcher } from "./live-watcher";
import { MessageGrid } from "./message-grid";
import "./styles.css";

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.8-4.67 4.54-4.67 1.31 0 2.68.24 2.68.24v2.95h-1.5c-1.5 0-1.96.93-1.96 1.87V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12Z" />
    </svg>
  );
}

// The whole Facebook Messages block: the live player while the church is
// streaming, then the grid of recent messages. Server component.
export async function FacebookMessagesSection() {
  const { status, live, messages } = await getFacebookMessages();

  return (
    <div className="ct-fbm">
      {/* Notices a stream starting or ending without anyone reloading the page. */}
      {status === "ok" ? <LiveWatcher feed={feedAddress()} liveId={live?.id ?? null} /> : null}

      {live ? (
        <section className="ct-fbm-live" aria-label="Live stream">
          <p className="ct-fbm-live-pill">
            <span className="ct-fbm-live-dot" />
            Live Now
          </p>
          <h2 className="ct-fbm-live-heading">{config.liveHeading}</h2>
          <p className="ct-fbm-live-sub">{config.liveSubtext}</p>
          <div className="ct-fbm-player">
            <iframe
              src={playerSrc(live.url)}
              title={live.title}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a className="ct-fbm-live-link" href={live.url}>
            Watch on Facebook instead
          </a>
        </section>
      ) : null}

      <section className="ct-fbm-recent">
        <div className="ct-fbm-heading">
          <p>{config.recentEyebrow}</p>
          <h2>{config.recentHeading}</h2>
        </div>

        {messages.length > 0 ? (
          <>
            <MessageGrid messages={messages} />
            <div className="ct-fbm-foot">
              <a className="ct-fbm-button" href={config.facebookUrl}>
                <FacebookIcon />
                See More on Facebook
              </a>
            </div>
          </>
        ) : (
          <div className="ct-fbm-empty">
            <h3>{status === "ok" ? "New messages are on the way" : "Watch our messages on Facebook"}</h3>
            <p>
              {status === "ok"
                ? "Our services will appear here as soon as they are streamed. Until then, you can find us on Facebook."
                : "We stream our services on our Facebook Page. Follow us there to watch live and catch up on recent messages."}
            </p>
            <a className="ct-fbm-button" href={config.facebookUrl}>
              <FacebookIcon />
              Visit Our Facebook Page
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
