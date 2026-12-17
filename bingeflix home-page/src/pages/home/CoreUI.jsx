import React, { useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Film, Tv, Sparkles, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { VERDICTS } from "../../data/catalog";
import { getUserKey, dominantVerdict } from "../../utils/helpers";
import { getDynamicStatus, getDynamicMeta } from "../../services/tmdb";
import { toggleWatchlist } from "../../store/bingeflixSlice";

/* ============================== CORE UI COMPONENTS ============================== */

export function TypeIcon({ type, size = 16 }) {
  if (type === "show") return <Tv size={size} strokeWidth={1.5} />;
  if (type === "anime") return <Sparkles size={size} strokeWidth={1.5} />;
  return <Film size={size} strokeWidth={1.5} />;
}

export function MeterBar({ split }) {
  const label = VERDICTS.map((v) => `${v.label} ${split[v.key]} percent`).join(", ");
  return (
    <div className="meter-bar" role="img" aria-label={`Community verdict: ${label}`}>
      {VERDICTS.map((v) => (
        <span key={v.key} className="meter-seg" style={{ width: `${split[v.key]}%`, background: v.color }} />
      ))}
    </div>
  );
}

export function MeterLegend({ split }) {
  return (
    <div className="meter-legend">
      {VERDICTS.map((v) => (
        <div key={v.key} className="meter-legend-item">
          <span className="meter-legend-emoji">{v.emoji}</span>
          <span className="meter-legend-label">{v.label}</span>
          <span className="meter-legend-pct" style={{ color: v.color }}>{split[v.key]}%</span>
        </div>
      ))}
    </div>
  );
}

export function MeterButtons({ value, onChange }) {
  return (
    <div className="meter-buttons" role="group" aria-label="Rate this title">
      {VERDICTS.map((v) => (
        <button
          key={v.key}
          className={`meter-btn ${value === v.key ? "selected" : ""}`}
          style={{ "--verdict-color": v.color }}
          onClick={() => onChange(v.key)}
          aria-pressed={value === v.key}
          type="button"
        >
          <span className="meter-btn-emoji">{v.emoji}</span>
          <span className="meter-btn-label">{v.label}</span>
        </button>
      ))}
    </div>
  );
}

export function PosterCard({ movie, onOpen }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const inWatchlist = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.includes(movie.id) || false
  );
  const userVerdict = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.userVerdicts?.[movie.id]
  );

  const liveStatus = getDynamicStatus(movie);
  const isUpcoming = liveStatus === "upcoming";
  const dom = isUpcoming ? null : dominantVerdict(movie.split);
  const verdictInfo = !isUpcoming && userVerdict ? VERDICTS.find((v) => v.key === userVerdict) : null;

  return (
    <div className="poster-card">
      <button
        className="poster"
        style={{ backgroundImage: `linear-gradient(to top, rgba(9,5,6,0.95), transparent), url(${movie.posterImg})` }}
        onClick={onOpen}
        aria-label={`Open details for ${movie.title}`}
      >
        <span className="poster-scrim" aria-hidden="true" />
        <span className="poster-info">
          <span className="poster-title">{movie.title}</span>
          <span className="poster-meta-row">
            {dom && <span className="lean-dot" style={{ background: dom.color }} aria-hidden="true" />}
            <span className="poster-meta">{movie.year} · {getDynamicMeta(movie)}</span>
          </span>
        </span>
        {isUpcoming && <span className="poster-badge">Coming Soon</span>}
      </button>
      <button
        className={`bookmark-btn ${inWatchlist ? "active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          dispatch(toggleWatchlist(movie.id));
        }}
        aria-pressed={inWatchlist}
        aria-label={inWatchlist ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      >
        <Bookmark size={15} fill={inWatchlist ? "currentColor" : "none"} />
      </button>
      {verdictInfo && <span className="poster-uservote" title="Your verdict">{verdictInfo.emoji}</span>}
    </div>
  );
}

export function Rail({ title, icon, badge, badgeBg, movies, openMovie }) {
  const trackRef = useRef(null);
  if (!movies.length) return null;
  const scroll = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * trackRef.current.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <section className="rail">
      <div className="rail-head">
        <h2 className="rail-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {badge ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 28,
                height: 28,
                padding: "0 7px",
                borderRadius: 7,
                background: badgeBg || "var(--vermilion)",
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              {badge}
            </span>
          ) : (
            icon
          )}
          <span>{title}</span>
        </h2>
        <div className="rail-arrows">
          <button aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>
          <button aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="rail-track" ref={trackRef}>
        {movies.map((m) => (
          <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
        ))}
      </div>
    </section>
  );
}
