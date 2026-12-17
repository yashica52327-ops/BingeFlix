import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { getUserKey } from "../../utils/helpers";
import { PosterCard } from "../home/CoreUI";

export function WatchlistView({ allAvailableTitles, openMovie, goDiscover }) {
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const titles = useMemo(() => allAvailableTitles.filter((m) => watchlist.includes(m.id)), [allAvailableTitles, watchlist]);

  return (
    <section className="discover">
      <div className="discover-head">
        <h1 className="page-title">Your Watchlist</h1>
        <p className="page-sub">{titles.length} {titles.length === 1 ? "title" : "titles"} saved for later</p>
      </div>
      {titles.length > 0 ? (
        <div className="poster-grid">
          {titles.map((m) => (
            <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-title">Nothing saved yet</p>
          <p className="empty-sub">Tap the bookmark on any tale that catches your eye.</p>
          <button className="btn-primary sm" onClick={goDiscover}>Explore Titles</button>
        </div>
      )}
    </section>
  );
}

