import React from "react";
import { Search } from "lucide-react";
import { GENRES } from "../../data/catalog";
import { PosterCard } from "../home/CoreUI";

export function DiscoverView({ titles, isSearchingApi, searchQuery, onSearchChange, typeFilter, setTypeFilter, genreFilters, toggleGenre, sortBy, setSortBy, openMovie }) {
  const types = [["all", "All"], ["movie", "Movies"], ["show", "Shows"], ["anime", "Anime"]];
  return (
    <section className="discover">
      <div className="discover-head">
        <h1 className="page-title">Discover</h1>
        <p className="page-sub">
          {isSearchingApi
            ? "Searching OMDb database…"
            : `${titles.length} ${titles.length === 1 ? "tale" : "tales"} match your filters`}
        </p>
      </div>

      <div className="discover-controls">
        <div className="search-box static">
          <Search size={16} />
          <input type="text" placeholder="Search any movie or show worldwide…" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} aria-label="Search titles" />
        </div>
        <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by">
          <option value="trending">Trending</option>
          <option value="top">Top Rated</option>
          <option value="newest">Newest</option>
          <option value="az">A–Z</option>
        </select>
      </div>

      <div className="type-pills">
        {types.map(([key, label]) => (
          <button key={key} className={`pill ${typeFilter === key ? "active" : ""}`} onClick={() => setTypeFilter(key)}>{label}</button>
        ))}
      </div>

      <div className="genre-chips">
        {GENRES.map((g) => (
          <button key={g} className={`chip ${genreFilters.has(g) ? "active" : ""}`} onClick={() => toggleGenre(g)}>{g}</button>
        ))}
      </div>

      {titles.length > 0 ? (
        <div className="poster-grid">
          {titles.map((m) => (
            <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-title">{isSearchingApi ? "Searching…" : "No tales found"}</p>
          <p className="empty-sub">Try a different search or clear a few filters.</p>
        </div>
      )}
    </section>
  );
}

