import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Bookmark, TrendingUp, Play, ArrowRight } from "lucide-react";
import { getUserKey, computeSplit, formatPlatformLabel } from "../../utils/helpers";
import { getDynamicStatus, getDynamicMeta } from "../../services/tmdb";
import { toggleWatchlist } from "../../store/bingeflixSlice";
import { MeterBar, MeterLegend, Rail } from "./CoreUI";

/* ============================== VIEWS ============================== */

export function HomeView({ spotlight, talkOfTheTown, upcoming, platformRails, openMovie, onOpenRecap }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const userVerdicts = useSelector((state) => state.bingeflix.userActivity[userKey]?.userVerdicts || {});

 const publicReviews = useSelector((state) => state.bingeflix.publicReviews || {});
  const spotlightReviews = spotlight ? publicReviews[spotlight.id] || [] : [];
  const isSpotlightUpcoming = spotlight ? getDynamicStatus(spotlight) === "upcoming" : false;
  const inWatchlist = spotlight ? watchlist.includes(spotlight.id) : false;
  const split =
    spotlight && !isSpotlightUpcoming
      ? computeSplit(spotlight, userVerdicts[spotlight.id], spotlightReviews, user?.username)
      : null;

  return (
    <>
      <section className="hero-home">
        <div className="hero-glow glow-a" aria-hidden="true" />
        <div className="hero-glow glow-b" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-eyebrow">Movies · Shows · Anime</p>
          <h1 className="hero-title">Find Tales<br />That <i>Matter</i></h1>
          <p className="hero-sub">
            Rated by people who actually watch them — not critics, not bots. Just the verdict that counts, four honest words at a time.
          </p>
          <div className="hero-cta-row">
            <button
              className="btn-primary"
              onClick={() => document.getElementById("talk-of-the-town-rail")?.scrollIntoView({ behavior: "smooth" })}
            >
              Start Exploring <ArrowRight size={16} />
            </button>
            <button className="btn-ghost" onClick={onOpenRecap}>See Your Recap</button>
          </div>
        </div>

        {spotlight && (
          <div className="spotlight-card">
            <div className="spotlight-poster" style={{ backgroundImage: `url(${spotlight.posterImg})` }}></div>
            <div className="spotlight-info">
              <span className="spotlight-eyebrow"><TrendingUp size={13} /> #1 Trending Right Now</span>
              <h3 className="spotlight-title">{spotlight.title}</h3>
              <p className="spotlight-meta">
                {spotlight.year} · {getDynamicMeta(spotlight)} · {formatPlatformLabel(spotlight.platform)}
              </p>
              {isSpotlightUpcoming ? (
                <div style={{ fontStyle: "italic", color: "var(--text-dim)", fontSize: "0.82rem", margin: "4px 0 8px" }}>
                  ⏳ Releasing {spotlight.releaseDate}. Add to watchlist to be notified when verdicts unlock.
                </div>
              ) : (
                <>
                  <MeterBar split={split} />
                  <MeterLegend split={split} />
                </>
              )}
              <div className="spotlight-actions">
                <button className="btn-primary sm" onClick={() => openMovie(spotlight.id)}><Play size={14} /> View Details</button>
                <button
                  className={`btn-watchlist sm ${inWatchlist ? "active" : ""}`}
                  onClick={() => dispatch(toggleWatchlist(spotlight.id))}
                >
                  <Bookmark size={14} fill={inWatchlist ? "currentColor" : "none"} />
                  {inWatchlist ? "Saved" : "Watchlist"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <div id="talk-of-the-town-rail">
        <Rail title="Talk of the Town" icon="📣" movies={talkOfTheTown} openMovie={openMovie} />
      </div>

      <Rail title="Upcoming Releases" icon="📅" movies={upcoming} openMovie={openMovie} />

      {platformRails.map((rail) => (
        <Rail
          key={rail.key}
          title={rail.title}
          badge={rail.badge}
          badgeBg={rail.badgeBg}
          movies={rail.movies}
          openMovie={openMovie}
          onSeeAll={() => onSeeAllPlatform(rail.key)}
        />
      ))}

      <section
        className="rewind-banner"
        onClick={onOpenRecap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") onOpenRecap(); }}
      >
        <div className="rewind-copy">
          <span className="rewind-eyebrow">BingeFlix Rewind</span>
          <h2>Your Year In Cinema &amp; Pop Culture</h2>
          <p>Every watchlist add and honest verdict, wrapped into one recap. See yours whenever you're ready.</p>
        </div>
        <span className="rewind-cta">View My Recap <ArrowRight size={16} /></span>
      </section>
    </>
  );
}

