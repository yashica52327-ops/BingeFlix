import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Gift, Check, Lock, Globe, Calendar } from "lucide-react";
import { VERDICTS } from "../../data/catalog";
import {
  getUserKey,
  DEFAULT_WATCH_LATER_COLLECTION,
  formatPlatformLabel,
} from "../../utils/helpers";
import {
  createCollection,
  toggleCollectionVisibility,
  deleteCollection,
} from "../../store/bingeflixSlice";

/* ============================== MOCTALE 3-COLUMN MY PROFILE VIEW ============================== */

export function ProfileView({ allAvailableTitles, level, onOpenAuth, onOpenRecap, onOpenSettings, openMovie }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const [activeTab, setActiveTab] = useState("reviews");
  const [newColName, setNewColName] = useState("");
  const [newColPublic, setNewColPublic] = useState(true);

  const activity = useSelector((state) => state.bingeflix.userActivity[userKey] || {});
  const publicReviews = useSelector((state) => state.bingeflix.publicReviews || {});

  const ratedOrder = activity.ratedOrder || [];
  const userVerdicts = activity.userVerdicts || {};
  const interestedIds = activity.interested || [];
  const watchedIds = activity.watched || [];
  const collections = activity.collections || [DEFAULT_WATCH_LATER_COLLECTION];

  // Collect all reviews written by this user (plus rated titles if rated without text)
  const userReviewEntries = useMemo(() => {
    const handle = `@${(user?.username || user?.firstName || "guest").toLowerCase()}`;
    const entries = [];
    const seenMovieIds = new Set();

    Object.entries(publicReviews).forEach(([movieId, items]) => {
      const movie = allAvailableTitles.find((m) => m.id === movieId);
      if (!movie || !Array.isArray(items)) return;
      items.forEach((rev, idx) => {
        if (rev.user?.toLowerCase() === handle) {
          seenMovieIds.add(movieId);
          entries.push({
            key: `${movieId}-${idx}`,
            movie,
            verdict: rev.verdict,
            text: rev.text,
            createdAt: rev.createdAt,
          });
        }
      });
    });

    // Also show titles rated via the BingeFlix Meter where no long review text was written yet
    ratedOrder.slice().reverse().forEach((movieId) => {
      if (seenMovieIds.has(movieId)) return;
      const movie = allAvailableTitles.find((m) => m.id === movieId);
      const verdict = userVerdicts[movieId];
      if (movie && verdict) {
        entries.push({
          key: `rated-${movieId}`,
          movie,
          verdict,
          text: "",
          createdAt: null,
        });
      }
    });

    return entries;
  }, [publicReviews, allAvailableTitles, user, ratedOrder, userVerdicts]);

  const interestedMovies = useMemo(
    () => interestedIds.map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [interestedIds, allAvailableTitles]
  );

  const publicCollectionsCount = useMemo(
    () => collections.filter((c) => c.isPublic).length,
    [collections]
  );

  const joinedLabel = useMemo(() => {
    if (!user?.createdAt) return "Joined recently";
    const d = new Date(user.createdAt);
    if (isNaN(d.getTime())) return "Joined recently";
    return `Joined ${d.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`;
  }, [user]);

  function handleCreatePlaylist(e) {
    e.preventDefault();
    if (!newColName.trim()) return;
    dispatch(createCollection({ name: newColName.trim(), isPublic: newColPublic }));
    setNewColName("");
  }

  return (
    <section className="moctale-profile">
      {/* LEFT COLUMN: IDENTITY CARD */}
      <aside className="mp-sidebar-left">
        <div className="mp-avatar-large">
          {(user?.firstName || "G").charAt(0).toUpperCase()}
        </div>
        <h1 className="mp-name">{user ? `${user.firstName} ${user.lastName || ""}` : "Guest Cinephile"}</h1>
        <span className="mp-handle">@{user?.username || "guest"} · {level}</span>

        <div className="mp-stats-pair">
          <div className="mp-stat-box">
            <strong>{userReviewEntries.length}</strong>
            <span>Reviews Posted</span>
          </div>
          <div className="mp-stat-box">
            <strong>{publicCollectionsCount}</strong>
            <span>Public Collections</span>
          </div>
        </div>

        <div className="mp-meta-list">
          <div className="mp-meta-row">
            <Check size={14} color="var(--goodtogo)" />
            <span>{watchedIds.length} Titles Watched</span>
          </div>
          <div className="mp-meta-row">
            <Calendar size={14} color="var(--text-dim)" />
            <span>{joinedLabel}</span>
          </div>
        </div>

        {user ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button className="btn-ghost sm" style={{ width: "100%" }} onClick={onOpenSettings}>
              Edit Profile
            </button>
            <button className="btn-ghost sm" style={{ width: "100%", borderColor: "var(--brick)" }} onClick={onOpenRecap}>
              <Gift size={14} /> View Rewind
            </button>
          </div>
        ) : (
          <button className="btn-primary sm" style={{ width: "100%" }} onClick={onOpenAuth}>
            Sign In to Sync Cloud
          </button>
        )}
      </aside>

      {/* CENTER COLUMN: REVIEWS & COLLECTIONS TABS */}
      <div className="mp-center">
        <div className="mp-tabs" role="tablist">
          <button
            type="button"
            className={`mp-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({userReviewEntries.length})
          </button>
          <button
            type="button"
            className={`mp-tab-btn ${activeTab === "collections" ? "active" : ""}`}
            onClick={() => setActiveTab("collections")}
          >
            Collections ({collections.length})
          </button>
        </div>

        {activeTab === "reviews" ? (
          userReviewEntries.length > 0 ? (
            <div>
              {userReviewEntries.map((entry) => {
                const vObj = VERDICTS.find((v) => v.key === entry.verdict);
                return (
                  <article key={entry.key} className="mp-review-item">
                    <div
                      className="mp-review-poster"
                      style={{ backgroundImage: `url(${entry.movie.posterImg})` }}
                      onClick={() => openMovie(entry.movie.id)}
                    />
                    <div className="mp-review-body">
                      <div className="mp-review-top">
                        <h3 className="mp-review-title" onClick={() => openMovie(entry.movie.id)}>
                          {entry.movie.title}
                        </h3>
                        {vObj && (
                          <span className="mp-verdict-pill" style={{ background: vObj.color }}>
                            {vObj.label}
                          </span>
                        )}
                      </div>
                      <div className="mp-review-meta">
                        {entry.movie.type === "movie" ? "Movie" : entry.movie.type === "show" ? "Show" : "Anime"} · {entry.movie.year}
                      </div>
                      {entry.text ? (
                        <p className="mp-review-text">{entry.text}</p>
                      ) : (
                        <p className="mp-review-text" style={{ color: "var(--text-dim)", fontStyle: "italic" }}>
                          Rated {vObj?.emoji} {vObj?.label} on the BingeFlix Meter.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-title">No reviews posted yet</p>
              <p className="empty-sub">Open any released movie or series and share your verdict.</p>
            </div>
          )
        ) : (
          <div>
            {/* Create New Collection Bar */}
            <form className="collection-card" onSubmit={handleCreatePlaylist}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", margin: "0 0 10px" }}>
                Create a New Collection
              </h3>
              <div className="col-create-bar" style={{ marginTop: 0 }}>
                <input
                  type="text"
                  placeholder="Playlist name (e.g. Nolan Mindbenders, Best Anime)…"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                />
                <button
                  type="button"
                  className={`visibility-badge ${newColPublic ? "public" : ""}`}
                  onClick={() => setNewColPublic((p) => !p)}
                >
                  {newColPublic ? <><Globe size={13} /> Public</> : <><Lock size={13} /> Private</>}
                </button>
                <button type="submit" className="btn-primary sm" disabled={!newColName.trim()}>
                  Create
                </button>
              </div>
            </form>

            {/* List User Collections */}
            {collections.map((col) => {
              const colMovies = col.items
                .map((id) => allAvailableTitles.find((m) => m.id === id))
                .filter(Boolean);
              return (
                <div key={col.id} className="collection-card">
                  <div className="collection-card-head">
                    <div className="collection-title-wrap">
                      <h3 className="collection-title">{col.name}</h3>
                      <button
                        type="button"
                        className={`visibility-badge ${col.isPublic ? "public" : ""}`}
                        onClick={() => dispatch(toggleCollectionVisibility(col.id))}
                        title="Click to switch between Public and Private"
                      >
                        {col.isPublic ? <><Globe size={12} /> Public</> : <><Lock size={12} /> Private</>}
                      </button>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                        {colMovies.length} {colMovies.length === 1 ? "title" : "titles"}
                      </span>
                    </div>
                    {col.id !== "watch-later" && (
                      <button
                        type="button"
                        className="btn-ghost sm"
                        style={{ padding: "5px 12px", fontSize: "0.75rem", color: "var(--vermilion)" }}
                        onClick={() => dispatch(deleteCollection(col.id))}
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {colMovies.length > 0 ? (
                    <div className="collection-strip">
                      {colMovies.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className="collection-mini-poster"
                          onClick={() => openMovie(m.id)}
                        >
                          <div
                            className="collection-mini-img"
                            style={{ backgroundImage: `url(${m.posterImg})` }}
                          />
                          <span className="collection-mini-name">{m.title}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: "var(--text-faint)", fontSize: "0.82rem", margin: 0 }}>
                      Empty playlist — open any movie or show and click "Add to Collection".
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: INTERESTED IN (UPCOMING MOVIES) */}
      <aside className="mp-sidebar-right">
        <h2 className="mp-right-title">Interested In</h2>
        {interestedMovies.length > 0 ? (
          <div className="interested-list">
            {interestedMovies.map((m) => (
              <button
                key={m.id}
                type="button"
                className="interested-item"
                onClick={() => openMovie(m.id)}
              >
                <div
                  className="interested-thumb"
                  style={{ backgroundImage: `url(${m.posterImg})` }}
                />
                <div className="interested-info">
                  <strong>{m.title}</strong>
                  <span>{m.releaseDate || m.year}</span>
                  <span>{formatPlatformLabel(m.platform)}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--text-dim)", fontSize: "0.84rem", margin: 0, lineHeight: 1.5 }}>
            No upcoming titles marked yet. Open any upcoming release and click <strong>Mark as Interested</strong> to track it here.
          </p>
        )}
      </aside>
    </section>
  );
}

