import React, { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Bookmark, ChevronLeft, Volume2, VolumeX,
  Clock, Check, FolderPlus
} from "lucide-react";
import { VERDICTS, PLATFORMS_LIST } from "../../data/catalog";
import {
  getUserKey,
  DEFAULT_WATCH_LATER_COLLECTION,
  computeSplit,
} from "../../utils/helpers";
import { getMovieDetails } from "../../services/omdb";
import {
  getDynamicStatus,
  getDynamicMeta,
  fetchIndiaLiveMetadata,
  getPlatformDirectUrl,
} from "../../services/tmdb";
import {
  toggleWatched,
  toggleInterested,
  rateTitle,
  postReview,
  cacheDynamicTitles,
  toggleTitleInCollection,
} from "../../store/bingeflixSlice";
import { TypeIcon, MeterBar, MeterLegend, MeterButtons } from "../home/CoreUI";
import { CollectionModal } from "../watchlist/CollectionModal";

/* ============================== DETAIL PAGE (MOCTALE FULL-BLEED LAYOUT) ============================== */

export function MovieDetailPage({ movie, onBack, similar, onOpenSimilar, onRequireAuthForReview }) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(currentUser);

  const activity = useSelector((state) => state.bingeflix.userActivity[userKey] || {});
  const isWatched = activity.watched?.includes(movie.id) || false;
  const isInterested = activity.interested?.includes(movie.id) || false;
  const collections = activity.collections || [DEFAULT_WATCH_LATER_COLLECTION];
  const watchLaterCol = collections.find(
    (c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later"
  );
  const isInWatchLater = watchLaterCol?.items?.includes(movie.id) || false;
  const savedCollectionsCount = collections.filter((c) => c.items.includes(movie.id)).length;

  const userVerdict = activity.userVerdicts?.[movie.id];
  const publicReviews = useSelector((state) => state.bingeflix.publicReviews[movie.id] || []);

  const [isMuted, setIsMuted] = useState(true);
  const [draftVerdict, setDraftVerdict] = useState(userVerdict || null);
  const [draftText, setDraftText] = useState("");
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateLiveDetails() {
      let baseMovie = movie;
      if (movie.isExternal && movie.imdbID && movie.crew === "TBA") {
        const fullDetails = await getMovieDetails(movie.imdbID);
        if (fullDetails && active) {
          baseMovie = { ...movie, ...fullDetails };
          dispatch(cacheDynamicTitles([baseMovie]));
        }
      }

      if (!baseMovie.indiaSynced) {
        const liveIndia = await fetchIndiaLiveMetadata(baseMovie);
        if (active) {
          dispatch(
            cacheDynamicTitles([
              {
                ...baseMovie,
                ...(liveIndia || {}),
                indiaSynced: true,
              },
            ])
          );
        }
      }
    }

    hydrateLiveDetails();
    return () => {
      active = false;
    };
  }, [movie.id, movie.isExternal, movie.imdbID, movie.crew, movie.indiaSynced, dispatch]);

const liveStatus = getDynamicStatus(movie);
  const isUpcoming = liveStatus === "upcoming";
  const split = !isUpcoming
    ? computeSplit(movie, userVerdict, publicReviews, currentUser?.username)
    : null;
  const totalVotesCount = (movie.votes || 0) + publicReviews.length;

  useEffect(() => {
    setDraftVerdict(userVerdict || null);
  }, [userVerdict]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [movie.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !collectionModalOpen) onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, collectionModalOpen]);

  const heroMetaFields = [
    [movie.type === "movie" ? "Directed By" : "Created By", movie.crew],
    ["Country", movie.country],
    ["Language", movie.language],
    ["Runtime", movie.runtime],
  ].filter((f) => f && f[1] && f[1] !== "TBA");

  const allReviews = [...publicReviews, ...(movie.reviews || [])];

  const displayedPlatforms = useMemo(() => {
    const current = Array.isArray(movie.platform)
      ? movie.platform
      : movie.platform && movie.platform !== "TBA"
      ? [movie.platform]
      : [];
    const merged = [...PLATFORMS_LIST];
    current.forEach((p) => {
      if (!merged.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
        merged.push(p);
      }
    });
    return merged;
  }, [movie.platform]);

  const isTheatresOnly =
    (!Array.isArray(movie.platform) && movie.platform === "Theatres") ||
    (Array.isArray(movie.platform) && movie.platform.length === 1 && movie.platform[0] === "Theatres");

  function submitReview() {
    if (isUpcoming || !draftVerdict || !draftText.trim()) return;
    if (!currentUser) {
      onRequireAuthForReview({ movieId: movie.id, text: draftText.trim(), verdict: draftVerdict });
      return;
    }
    dispatch(postReview({
      movieId: movie.id,
      text: draftText.trim(),
      verdict: draftVerdict,
      author: currentUser.username || currentUser.firstName,
    }));
    setDraftText("");
  }

  return (
    <div className="detail-page">
      {/* 1. Full-Bleed Edge-to-Edge Hero Banner */}
      <div className="detail-hero-banner">
        <button className="detail-page-back" onClick={onBack}>
          <ChevronLeft size={16} /> Back
        </button>

        {movie.trailerUrl ? (
          <div className="widescreen-trailer-container">
            <iframe
              className="widescreen-trailer-iframe"
              src={`${movie.trailerUrl}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${movie.trailerUrl.split('/').pop()}&rel=0`}
              title={`${movie.title} Trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
            <div className="trailer-overlay-bar">
              <span className="live-tag">{isUpcoming ? "Official Preview" : "Autoplaying Trailer"}</span>
              <button className="sound-toggle-btn" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                <span>{isMuted ? "Unmute" : "Muted"}</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            className="detail-hero-backdrop-fallback"
            style={{ backgroundImage: `url(${movie.posterImg})` }}
          />
        )}
      </div>

      {/* 2. Two-Column Grid Overlapping Bottom of Hero */}
      <div className="detail-layout">
        {/* LEFT MAIN COLUMN */}
        <div className="detail-main">
          <div className="detail-identity">
            <div
              className="detail-poster-thumb"
              style={{ backgroundImage: `url(${movie.posterImg})` }}
            />
            <div>
              <span className="detail-type">
                <TypeIcon type={movie.type} size={13} /> {movie.type} · {movie.year}
              </span>
              <h1 className="detail-title">{movie.title}</h1>
              {heroMetaFields.length > 0 && (
                <div className="info-grid">
                  {heroMetaFields.map(([label, value]) => (
                    <div key={label} className="info-item">
                      <span className="info-label">{label}</span>
                      <span className="info-value">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="detail-body">
            <h3 className="detail-section-title">Overview</h3>
            {movie.tagline && (
              <p style={{ fontStyle: "italic", color: "var(--text-dim)", margin: "0 0 10px", fontSize: "0.9rem" }}>
                "{movie.tagline}"
              </p>
            )}
            <p className="detail-synopsis">{movie.synopsis}</p>

            <div className="detail-genres">
              {movie.genres.map((g) => (
                <span key={g} className="genre-chip">{g}</span>
              ))}
            </div>

            {movie.cast && movie.cast.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">Cast</h3>
                <div className="cast-scroll">
                  {movie.cast.map((c) => (
                    <div key={c.name} style={{ flex: "0 0 96px", textAlign: "center" }}>
                      <div className="cast-avatar">{c.name.charAt(0)}</div>
                      <span style={{ fontSize: "12px", fontWeight: 600, display: "block" }}>{c.name}</span>
                      <span style={{ fontSize: "11px", color: "var(--text-dim)", display: "block" }}>{c.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {movie.crew && movie.crew !== "TBA" && (
              <div className="detail-section">
                <h3 className="detail-section-title">Crew</h3>
                <div className="cast-scroll">
                  {movie.crew.split(",").map((person) => (
                    <div key={person.trim()} style={{ flex: "0 0 96px", textAlign: "center" }}>
                      <div className="cast-avatar" style={{ background: "linear-gradient(135deg, #404445, #1e191a)" }}>
                        {person.trim().charAt(0)}
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: 600, display: "block" }}>{person.trim()}</span>
                      <span style={{ fontSize: "11px", color: "var(--text-dim)", display: "block" }}>
                        {movie.type === "movie" ? "Director" : "Creator"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-section">
              <h3 className="detail-section-title">The BingeFlix Meter</h3>
              {isUpcoming ? (
                <div className="upcoming-banner">
                  <Clock size={20} className="upcoming-banner-icon" />
                  <div>
                    <strong style={{ display: "block", color: "var(--text)" }}>Verdicts Locked</strong>
                    <span>Community verdicts unlock once this title premieres on <strong>{movie.releaseDate}</strong>.</span>
                  </div>
                </div>
              ) : (
                <>
                  <p className="detail-section-sub">
                    {totalVotesCount >= 1000
                      ? `${Math.round(totalVotesCount / 100) / 10}k+ verdicts from the community`
                      : `${totalVotesCount} ${totalVotesCount === 1 ? "verdict" : "verdicts"} from the community`}
                  </p>
                  <MeterBar split={split} />
                  <MeterLegend split={split} />
                </>
              )}
            </div>

            <div className="detail-section">
              <h3 className="detail-section-title">Write a Review</h3>
              {isUpcoming ? (
                <div className="upcoming-banner">
                  <Bookmark size={20} className="upcoming-banner-icon" />
                  <div>
                    <strong style={{ display: "block", color: "var(--text)" }}>Reviews Not Yet Open</strong>
                    <span>Ratings and reviews open on release day. Mark this title as interested to track it on your profile.</span>
                  </div>
                </div>
              ) : (
                <>
                  <p className="detail-section-sub">Pick your verdict and share a few words.</p>
                  <div className="review-form">
                    <MeterButtons
                      value={draftVerdict}
                      onChange={(v) => {
                        setDraftVerdict(v);
                        dispatch(rateTitle({ id: movie.id, verdict: v }));
                      }}
                    />
                    <textarea
                      className="review-textarea"
                      placeholder={`What did you think of ${movie.title}?`}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      style={{ marginTop: 14 }}
                    />
                    <div className="review-form-foot">
                      <span className="review-form-hint">
                        {!draftVerdict ? "Select a verdict above" : !draftText.trim() ? "Add a few words to your review" : "Ready to post"}
                      </span>
                      <button
                        className="btn-primary sm"
                        onClick={submitReview}
                        disabled={!draftVerdict || !draftText.trim()}
                      >
                        Post Review
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {!isUpcoming && allReviews.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">What People Are Saying</h3>
                <div className="review-list">
                  {allReviews.map((r, i) => (
                    <div key={i} className="review-card">
                      <div className="review-head">
                        <span className="review-user">{r.user}</span>
                        <span className="review-verdict">{VERDICTS.find((v) => v.key === r.verdict)?.emoji}</span>
                      </div>
                      <p className="review-text">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {similar.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">More Tales Like This</h3>
                <div className="similar-row">
                  {similar.map((m) => (
                    <button key={m.id} className="similar-item" onClick={() => onOpenSimilar(m.id)}>
                      <span className="similar-poster" style={{ backgroundImage: `url(${m.posterImg})` }} />
                      <span className="similar-title">{m.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT STICKY SIDEBAR */}
        <aside className="detail-sidebar">
          {movie.releaseDate && (
            <div className="sidebar-release-box">
              <div>
                <span className="info-label" style={{ display: "block" }}>
                  {isUpcoming ? "Coming to Theaters" : "Release Date"}
                </span>
                <strong style={{ fontSize: "0.95rem" }}>{movie.releaseDate}</strong>
              </div>
            </div>
          )}

          {isUpcoming ? (
            <div className="detail-actions">
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => dispatch(toggleInterested(movie.id))}
              >
                <Bookmark size={16} fill={isInterested ? "currentColor" : "none"} />
                {isInterested ? "Interested ✓" : "Mark as Interested"}
              </button>

              <button
                className="btn-watchlist"
                onClick={() => setCollectionModalOpen(true)}
              >
                <FolderPlus size={16} />
                {savedCollectionsCount > 0
                  ? `In ${savedCollectionsCount} Collection${savedCollectionsCount > 1 ? "s" : ""}`
                  : "Add to Collection"}
              </button>
            </div>
          ) : (
            <div className="detail-actions">
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => dispatch(toggleWatched(movie.id))}
              >
                <Check size={16} />
                {isWatched ? "Watched ✓" : "Mark as Watched"}
              </button>

              <button
                className="btn-watchlist"
                onClick={() => setCollectionModalOpen(true)}
              >
                <FolderPlus size={16} />
                {savedCollectionsCount > 0
                  ? `Add to Collection (${savedCollectionsCount})`
                  : "Add to Collection"}
              </button>

              <button
                className={`btn-watchlist ${isInWatchLater ? "active" : ""}`}
                onClick={() =>
                  dispatch(
                    toggleTitleInCollection({
                      collectionId: watchLaterCol ? watchLaterCol.id : "watch-later",
                      movieId: movie.id,
                    })
                  )
                }
              >
                <Bookmark size={16} fill={isInWatchLater ? "currentColor" : "none"} />
                {isInWatchLater ? "In Watch Later ✓" : "Watch Later"}
              </button>
            </div>
          )}

          <div className="sidebar-card">
            <h3 className="detail-section-title" style={{ fontSize: "1.05rem", marginBottom: 12 }}>
              {isTheatresOnly ? "Tickets On" : "Where to Watch in India"}
            </h3>
            <div className="detail-genres" style={{ marginBottom: 0 }}>
              {displayedPlatforms.map((p) => {
                const isAvailable = Array.isArray(movie.platform)
                  ? movie.platform.some((plat) => plat.toLowerCase() === p.toLowerCase())
                  : movie.platform?.toLowerCase() === p.toLowerCase();

                const targetUrl = isAvailable
                  ? getPlatformDirectUrl(p, movie.title, movie.platformLinks, movie.watchUrl)
                  : null;

                if (isAvailable && targetUrl) {
                  return (
                    <a
                      key={p}
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="genre-chip active"
                      style={{
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        cursor: "pointer",
                      }}
                      title={`Open on ${p}`}
                    >
                      <span>{p}</span>
                      <span style={{ fontSize: "0.75rem", opacity: 0.85 }}>↗</span>
                    </a>
                  );
                }

                return (
                  <span
                    key={p}
                    className={`genre-chip ${isAvailable ? "active" : ""}`}
                    style={{ opacity: isAvailable ? 1 : 0.35 }}
                  >
                    {p}
                  </span>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {collectionModalOpen && (
        <CollectionModal
          movie={movie}
          onClose={() => setCollectionModalOpen(false)}
        />
      )}
    </div>
  );
}

