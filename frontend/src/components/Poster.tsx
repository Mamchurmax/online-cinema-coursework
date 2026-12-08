import { useState } from "react";

interface PosterProps {
  src: string | null;
  title: string;
  className?: string;
  /** Load right away instead of lazily (for images on the first screen). */
  eager?: boolean;
  /** "high" only for the main image of a page (its LCP candidate). */
  fetchPriority?: "high" | "low";
  /** Shared element name for page transitions (catalog card -> title page). */
  transitionName?: string;
}

/** Poster image with a neutral placeholder when there is no image or it fails to load. */
export function Poster({ src, title, className = "", eager, fetchPriority, transitionName }: PosterProps) {
  const [failed, setFailed] = useState(false);
  const style = transitionName ? { viewTransitionName: transitionName } : undefined;

  if (!src || failed) {
    return (
      <div className={`poster poster--empty ${className}`} role="img" aria-label={title} style={style}>
        <span>{title.slice(0, 1).toUpperCase()}</span>
      </div>
    );
  }

  return (
    <img
      className={`poster ${className}`}
      src={src}
      alt={title}
      loading={eager || fetchPriority === "high" ? "eager" : "lazy"}
      fetchPriority={fetchPriority}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}
