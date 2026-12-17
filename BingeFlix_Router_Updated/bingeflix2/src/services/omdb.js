const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = "https://www.omdbapi.com/";

const FALLBACK_POSTER =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80";

// Normalize OMDb item into BingeFlix's movie object structure
export function normalizeOmdbMovie(item, details = null) {
  const src = details || item;
  const rawPoster = src.Poster && src.Poster !== "N/A" ? src.Poster : FALLBACK_POSTER;
  const yearNum = parseInt((src.Year || "2024").slice(0, 4), 10) || 2024;
  const omdbType = (src.Type || "movie").toLowerCase();
  const mappedType = omdbType === "series" ? "show" : "movie";

  const actorsList =
    src.Actors && src.Actors !== "N/A"
      ? src.Actors.split(",").map((name) => ({
          name: name.trim(),
          character: "Cast",
        }))
      : [];

  const imdbRating = parseFloat(src.imdbRating);
  const perfection = !isNaN(imdbRating) ? Math.min(95, Math.round(imdbRating * 9.5)) : 65;
  const goodtogo = Math.max(4, Math.round((100 - perfection) * 0.65));
  const mid = Math.max(1, Math.round((100 - perfection) * 0.25));
  const skipit = Math.max(0, 100 - perfection - goodtogo - mid);

  return {
    id: src.imdbID,
    imdbID: src.imdbID,
    isExternal: true,
    title: src.Title,
    type: mappedType,
    year: yearNum,
    genres:
      src.Genre && src.Genre !== "N/A"
        ? src.Genre.split(",").map((g) => g.trim())
        : ["Drama"],
    meta: src.Runtime && src.Runtime !== "N/A" ? src.Runtime : src.Year || "Movie",
    platform: "Prime Video",
    status: yearNum > 2026 ? "upcoming" : "released",
    releaseDate: src.Released && src.Released !== "N/A" ? src.Released : src.Year,
    runtime: src.Runtime && src.Runtime !== "N/A" ? src.Runtime : "TBA",
    language:
      src.Language && src.Language !== "N/A"
        ? src.Language.split(",")[0].trim()
        : "English",
    country:
      src.Country && src.Country !== "N/A"
        ? src.Country.split(",")[0].trim()
        : "USA",
    crew: src.Director && src.Director !== "N/A" ? src.Director : "TBA",
    tagline: src.Awards && src.Awards !== "N/A" ? src.Awards : "",
    posterImg: rawPoster,
    trailerUrl: null,
    cast: actorsList,
    synopsis:
      src.Plot && src.Plot !== "N/A"
        ? src.Plot
        : "Synopsis unavailable for this title.",
    votes:
      src.imdbVotes && src.imdbVotes !== "N/A"
        ? parseInt(src.imdbVotes.replace(/,/g, ""), 10) || 1200
        : 1200,
    split: { perfection, goodtogo, mid, skipit },
    reviews: [],
  };
}

// 1. Search movies by name
export async function searchMovies(query, page = 1, type = "") {
  if (!API_KEY || !query?.trim()) return [];
  const typeParam = type === "show" ? "series" : type === "movie" ? "movie" : "";
  const url = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query.trim())}${
    typeParam ? `&type=${typeParam}` : ""
  }&page=${page}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.Response === "False") return [];
  return (data.Search || []).map((item) => normalizeOmdbMovie(item));
}

// 2. Get complete movie details by IMDb ID
export async function getMovieDetails(imdbID) {
  if (!API_KEY || !imdbID) return null;
  const url = `${BASE_URL}?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.Response === "False") return null;
  return normalizeOmdbMovie(data, data);
}

// 3. Discover movies using keywords
export async function discoverMovies(keyword) {
  return searchMovies(keyword);
}