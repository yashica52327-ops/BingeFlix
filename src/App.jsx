import React, { useState, useMemo, useEffect } from "react";
import { Provider, useSelector, useDispatch } from "react-redux";
import { TITLES, TRENDING_NOW_IDS } from "./data/catalog";
import { getUserKey } from "./utils/helpers";
import {
  store,
  hydrateCloudState,
  cacheDynamicTitles,
  postReview,
} from "./store/bingeflixSlice";
import { searchMovies } from "./services/omdb";
import { getDynamicStatus } from "./services/tmdb";
import {
  fetchUserActivityFromCloud,
  fetchAllPublicReviewsFromCloud,
} from "./services/firebase";
import { STYLES } from "./styles/themeStyles";
import { Navbar, MobileTabBar } from "./pages/home/Navbar";
import { HomeView } from "./pages/home/HomeView";
import { DiscoverView } from "./pages/discover/DiscoverView";
import { MovieDetailPage } from "./pages/discover/MovieDetailPage";
import { WatchlistView } from "./pages/watchlist/WatchlistView";
import { RecapModal } from "./pages/watchlist/RecapModal";
import { AuthOverlay } from "./pages/login/AuthOverlay";
import { ProfileView } from "./pages/login/ProfileView";
import { SettingsView } from "./pages/login/SettingsView";

/* ============================== MAIN APP CONTENT ============================== */

function BingeFlixContent() {
  const dispatch = useDispatch();

  const [view, setView] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [genreFilters, setGenreFilters] = useState(() => new Set());
  const [platformFilter, setPlatformFilter] = useState("all");
  const [sortBy, setSortBy] = useState("trending");
  const [selectedId, setSelectedId] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [pendingReview, setPendingReview] = useState(null);
  const [apiResults, setApiResults] = useState([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);

  const user = useSelector((state) => state.bingeflix.user);
  const dynamicTitles = useSelector((state) => state.bingeflix.dynamicTitles);
  const userKey = getUserKey(user);

  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const userVerdicts = useSelector((state) => state.bingeflix.userActivity[userKey]?.userVerdicts || {});
  const ratedOrder = useSelector((state) => state.bingeflix.userActivity[userKey]?.ratedOrder || []);

  useEffect(() => {
    let active = true;
    async function loadCloudData() {
      try {
        const [publicReviews, activity] = await Promise.all([
          fetchAllPublicReviewsFromCloud(),
          userKey !== "__guest__" ? fetchUserActivityFromCloud(userKey) : Promise.resolve(null),
        ]);
        if (active) {
          dispatch(hydrateCloudState({ userKey, activity, publicReviews }));
        }
      } catch (err) {
        console.error("Failed loading initial Firestore data:", err);
      }
    }
    loadCloudData();
    return () => {
      active = false;
    };
  }, [userKey, dispatch]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setApiResults([]);
      setIsSearchingApi(false);
      return;
    }

    setIsSearchingApi(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchMovies(trimmed, 1, typeFilter === "all" ? "" : typeFilter);
        setApiResults(results);
        if (results.length > 0) {
          dispatch(cacheDynamicTitles(results));
        }
      } catch (err) {
        console.error("OMDb search error:", err);
      } finally {
        setIsSearchingApi(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, typeFilter, dispatch]);

  const allAvailableTitles = useMemo(() => {
    const map = new Map();
    TITLES.forEach((m) => map.set(m.id, { ...m, ...(dynamicTitles[m.id] || {}) }));
    Object.values(dynamicTitles).forEach((m) => {
      if (!map.has(m.id)) map.set(m.id, m);
    });
    return Array.from(map.values());
  }, [dynamicTitles]);

const navigateTo = (targetView) => {
    setSelectedId(null);
    if (targetView !== "discover") setPlatformFilter("all");
    setView(targetView);
  };

  const openMovie = (id) => setSelectedId(id);
  const closeMovie = () => setSelectedId(null);

  const openDiscoverWithPlatform = (plat) => {
    setSelectedId(null);
    setTypeFilter("all");
    setGenreFilters(new Set());
    setSearchQuery("");
    setPlatformFilter(plat);
    setView("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchChange = (v) => {
    setSearchQuery(v);
    if (v) {
      setSelectedId(null);
      setView("discover");
    }
  };

  const toggleGenre = (g) => {
    setGenreFilters((prev) => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g); else next.add(g);
      return next;
    });
  };

  const matchesPlatform = (movie, target) => {
    const list = Array.isArray(movie.platform) ? movie.platform : [movie.platform || ""];
    if (target === "JioHotstar") {
      return list.some((p) => /hotstar|jiohotstar/i.test(p));
    }
    return list.some((p) => p.toLowerCase() === target.toLowerCase());
  };

  const filteredTitles = useMemo(() => {
    const localMatches = TITLES.map((m) => ({ ...m, ...(dynamicTitles[m.id] || {}) })).filter((m) => {
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (platformFilter !== "all" && !matchesPlatform(m, platformFilter)) return false;
      if (genreFilters.size > 0 && !m.genres.some((g) => genreFilters.has(g))) return false;
      if (searchQuery && !m.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });

    const existingNames = new Set(localMatches.map((m) => m.title.toLowerCase()));
    const merged = [
      ...localMatches,
      ...(platformFilter === "all"
        ? apiResults.filter((m) => !existingNames.has(m.title.toLowerCase()))
        : []),
    ];

    if (sortBy === "top") return [...merged].sort((a, b) => (b.split?.perfection || 0) - (a.split?.perfection || 0));
    if (sortBy === "az") return [...merged].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "newest") return [...merged].sort((a, b) => b.year - a.year);
    return [...merged].sort((a, b) => (b.votes || 0) - (a.votes || 0));
  }, [typeFilter, platformFilter, genreFilters, searchQuery, sortBy, apiResults, dynamicTitles]);

  const talkOfTheTown = useMemo(
    () => TRENDING_NOW_IDS.map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [allAvailableTitles]
  );
  const upcoming = useMemo(
    () => allAvailableTitles.filter((m) => getDynamicStatus(m) === "upcoming" && !m.isExternal),
    [allAvailableTitles]
  );

  const platformRails = useMemo(() => {
    const nonExternal = allAvailableTitles.filter((m) => !m.isExternal);
    const byPlatform = (target) => nonExternal.filter((m) => matchesPlatform(m, target));
    const fallbackTop = nonExternal.filter((m) => getDynamicStatus(m) === "released").slice(0, 6);

    return [
      {
        key: "Netflix",
        title: "Don't Miss These on Netflix",
        badge: "N",
        badgeBg: "#E50914",
        movies: byPlatform("Netflix"),
      },
      {
        key: "Prime Video",
        title: "Worth Watching on Prime Video",
        badge: "prime",
        badgeBg: "#00A8E1",
        movies: byPlatform("Prime Video"),
      },
      {
        key: "JioHotstar",
        title: "Don't Miss These on JioHotstar",
        badge: "✦",
        badgeBg: "#1D4ED8",
        movies: byPlatform("JioHotstar"),
      },
      {
        key: "Sony LIV",
        title: "Don't Miss These on Sony LIV",
        badge: "LIV",
        badgeBg: "#7C3AED",
        movies: byPlatform("Sony LIV").length ? byPlatform("Sony LIV") : fallbackTop,
      },
      {
        key: "Crunchyroll",
        title: "Worth Watching on Crunchyroll",
        badge: "C",
        badgeBg: "#F47521",
        movies: byPlatform("Crunchyroll"),
      },
      {
        key: "Apple TV+",
        title: "Worth Watching on Apple TV+",
        badge: "tv+",
        badgeBg: "#27272A",
        movies: byPlatform("Apple TV+").length ? byPlatform("Apple TV+") : fallbackTop,
      },
    ];
  }, [allAvailableTitles]);

  const spotlight = talkOfTheTown[0];

  const selectedMovie = selectedId
    ? allAvailableTitles.find((m) => m.id === selectedId) || null
    : null;

  const similar = useMemo(() => {
    if (!selectedMovie) return [];
    return allAvailableTitles.filter(
      (m) => !m.isExternal && m.id !== selectedMovie.id && m.genres.some((g) => selectedMovie.genres.includes(g))
    ).slice(0, 6);
  }, [selectedMovie, allAvailableTitles]);

  const watchlistTitles = useMemo(
    () => allAvailableTitles.filter((m) => watchlist.includes(m.id)),
    [allAvailableTitles, watchlist]
  );
  const ratedTitles = useMemo(
    () => ratedOrder.slice().reverse().map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [allAvailableTitles, ratedOrder]
  );

  const level = useMemo(() => {
    const n = ratedOrder.length;
    if (n === 0) return "New Recruit";
    if (n < 5) return "Casual Viewer";
    if (n < 10) return "Cinephile in Training";
    if (n < 15) return "Cinephile";
    return "Certified Culture Head";
  }, [ratedOrder]);

  const recapStats = useMemo(() => {
    const counts = { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 };
    Object.values(userVerdicts).forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
    const favEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const genreCount = {};
    [...watchlistTitles, ...ratedTitles].forEach((m) => m.genres.forEach((g) => { genreCount[g] = (genreCount[g] || 0) + 1; }));
    const genreEntry = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0];
    return {
      rated: ratedOrder.length,
      watchlist: watchlist.length,
      favoriteVerdict: favEntry && favEntry[1] > 0 ? favEntry[0] : null,
      favoriteGenre: genreEntry ? genreEntry[0] : null,
    };
  }, [userVerdicts, watchlistTitles, ratedTitles, ratedOrder, watchlist]);

  return (
    <>
      <style>{STYLES}</style>
      <div className="bf-root">
        <Navbar
          view={selectedMovie ? "" : view}
          onNavigate={navigateTo}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenAuth={() => setAuthOpen(true)}
        />

        <main className="main-content">
          {selectedMovie ? (
            <MovieDetailPage
              movie={selectedMovie}
              onBack={closeMovie}
              similar={similar}
              onOpenSimilar={(id) => setSelectedId(id)}
              onRequireAuthForReview={(reviewData) => {
                setPendingReview(reviewData);
                setAuthOpen(true);
              }}
            />
          ) : (
            <>
              {view === "home" && (
                <HomeView
                  spotlight={spotlight}
                  talkOfTheTown={talkOfTheTown}
                  upcoming={upcoming}
                  platformRails={platformRails}
                  openMovie={openMovie}
                  onSeeAllPlatform={openDiscoverWithPlatform}
                  onOpenRecap={() => setRecapOpen(true)}
                />
              )}
              {view === "discover" && (
                <DiscoverView
                  titles={filteredTitles}
                  isSearchingApi={isSearchingApi}
                  searchQuery={searchQuery}
                  onSearchChange={handleSearchChange}
                  typeFilter={typeFilter}
                  setTypeFilter={setTypeFilter}
                  genreFilters={genreFilters}
                  toggleGenre={toggleGenre}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  openMovie={openMovie}
                />
              )}
              {view === "watchlist" && (
                <WatchlistView
                  allAvailableTitles={allAvailableTitles}
                  openMovie={openMovie}
                  goDiscover={() => navigateTo("discover")}
                />
              )}
              {view === "profile" && (
                <ProfileView
                  allAvailableTitles={allAvailableTitles}
                  level={level}
                  onOpenAuth={() => setAuthOpen(true)}
                  onOpenRecap={() => setRecapOpen(true)}
                  onOpenSettings={() => navigateTo("settings")}
                  openMovie={openMovie}
                />
              )}
              {view === "settings" && (
                <SettingsView onBack={() => navigateTo("profile")} />
              )}
            </>
          )}
        </main>

        <MobileTabBar view={selectedMovie ? "" : view} onNavigate={navigateTo} />

        {authOpen && (
          <AuthOverlay
            onClose={() => { setAuthOpen(false); setPendingReview(null); }}
            onAuthSuccess={(acc) => {
              setAuthOpen(false);
              if (pendingReview) {
                dispatch(postReview({
                  movieId: pendingReview.movieId,
                  text: pendingReview.text,
                  verdict: pendingReview.verdict,
                  author: acc.username || acc.firstName,
                }));
                setPendingReview(null);
              }
            }}
          />
        )}

        {recapOpen && (
          <RecapModal
            stats={recapStats}
            level={level}
            onClose={() => setRecapOpen(false)}
            onExplore={() => { setRecapOpen(false); navigateTo("discover"); }}
          />
        )}

        <footer className="site-footer">
          <p>BingeFlix — Real community verdicts on the stories that matter.</p>
        </footer>
      </div>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BingeFlixContent />
    </Provider>
  );
}