"use client";

import { useEffect, useMemo, useState } from "react";
import { playerSrc, type FacebookMessage } from "./lib";

function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72L19 12 8 5.14Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

// Grid of recent messages. A card plays its video in a lightbox, in
// Facebook's own player, without leaving the church's site.
export function MessageGrid({ messages }: { messages: FacebookMessage[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  // A thumbnail Facebook no longer serves falls back to the plain tile.
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const active = useMemo(() => messages.find((m) => m.id === activeId) || null, [activeId, messages]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <>
      <div className="ct-fbm-grid">
        {messages.map((message) => {
          const showThumb = Boolean(message.thumbnail) && !broken[message.id];
          const inside = (
            <>
              <span className={showThumb ? "ct-fbm-thumb" : "ct-fbm-thumb ct-fbm-thumb-blank"}>
                {showThumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={message.thumbnail ?? ""}
                    alt=""
                    loading="lazy"
                    onError={() => setBroken((b) => ({ ...b, [message.id]: true }))}
                  />
                ) : null}
                {message.duration ? <span className="ct-fbm-length">{message.duration}</span> : null}
                <span className="ct-fbm-play">
                  <PlayIcon />
                </span>
              </span>
              <span className="ct-fbm-body">
                <span className="ct-fbm-date">{message.date}</span>
                <span className="ct-fbm-title">{message.title}</span>
                {message.embeddable ? null : <span className="ct-fbm-offsite">Plays on Facebook</span>}
              </span>
            </>
          );
          // Facebook won't play some videos on other websites (usually for the
          // music in them). Those open on Facebook rather than showing an error.
          return message.embeddable ? (
            <button key={message.id} type="button" className="ct-fbm-card" onClick={() => setActiveId(message.id)}>
              {inside}
            </button>
          ) : (
            <a key={message.id} className="ct-fbm-card" href={message.url} target="_blank" rel="noopener">
              {inside}
            </a>
          );
        })}
      </div>

      {active ? (
        <div className="ct-fbm-modal" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActiveId(null)}>
          <button type="button" className="ct-fbm-modal-close" onClick={() => setActiveId(null)} aria-label="Close video" autoFocus>
            <CloseIcon />
          </button>
          <div className="ct-fbm-modal-player" onClick={(e) => e.stopPropagation()}>
            <iframe
              src={playerSrc(active.url)}
              title={active.title}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a className="ct-fbm-modal-link" href={active.url} onClick={(e) => e.stopPropagation()}>
            Open on Facebook
          </a>
        </div>
      ) : null}
    </>
  );
}
