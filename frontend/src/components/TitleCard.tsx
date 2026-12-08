import { Link, useViewTransitionState } from "react-router";

import type { TitleListItem } from "../api/types";
import { usePrefetchTitle } from "../hooks/useCatalog";
import { formatRating, TITLE_TYPE_LABEL } from "../utils/format";
import { Poster } from "./Poster";

export const TITLE_POSTER_TRANSITION = "title-poster";

// The same title can be on screen twice (recommendations and the catalog), and a view
// transition name must be unique, so only the card that was actually clicked gets it.
let lastClickedCard: string | null = null;

interface TitleCardProps {
  title: TitleListItem;
  /** Where the card is shown; tells apart two cards of the same title. */
  source?: string;
  eager?: boolean;
}

export function TitleCard({ title, source = "catalog", eager }: TitleCardProps) {
  const to = `/titles/${title.id}`;
  const cardKey = `${source}:${title.id}`;
  const transitioning = useViewTransitionState(to);
  const prefetch = usePrefetchTitle();
  const rating = formatRating(title.rating);
  const genres = title.genres.slice(0, 2).map((g) => g.name).join(", ");

  return (
    <Link
      to={to}
      viewTransition
      className="title-card"
      onPointerEnter={() => prefetch(title.id)}
      onFocus={() => prefetch(title.id)}
      onClick={() => (lastClickedCard = cardKey)}
    >
      <div className="title-card__poster">
        <Poster
          src={title.poster_url}
          title={title.title}
          eager={eager}
          transitionName={transitioning && lastClickedCard === cardKey ? TITLE_POSTER_TRANSITION : undefined}
        />
        {rating && <span className="badge badge--rating">★ {rating}</span>}
        {title.type === "series" && <span className="badge badge--type">{TITLE_TYPE_LABEL.series}</span>}
        {title.has_video && <span className="badge badge--online">▶ Онлайн</span>}
      </div>
      <h3 className="title-card__name">{title.title}</h3>
      <p className="title-card__meta">
        {[title.release_year, genres].filter(Boolean).join(" · ") || " "}
      </p>
    </Link>
  );
}

export function TitleCardSkeleton() {
  return (
    <div className="title-card title-card--skeleton" aria-hidden="true">
      <div className="title-card__poster skeleton" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
    </div>
  );
}
