const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const PROVIDER_NORMALIZE = {
  "Amazon Prime Video": "Prime Video",
  "Amazon Video": "Prime Video",
  "Disney Plus": "Disney+ Hotstar",
  "Disney+ Hotstar": "Disney+ Hotstar",
  "JioHotstar": "Disney+ Hotstar",
  "Hotstar": "Disney+ Hotstar",
  "Apple TV Plus": "Apple TV+",
  "Apple TV+": "Apple TV+",
  "Apple TV": "Apple TV+",
  "Sony Liv": "Sony LIV",
  "SonyLIV": "Sony LIV",
  "Zee5": "Zee5",
  "ZEE5": "Zee5",
  "Netflix": "Netflix",
  "Crunchyroll": "Crunchyroll",
  "Max": "HBO Max",
  "HBO Max": "HBO Max",
};

const DIRECT_PLATFORM_SEARCH = {
  "Netflix": (q) => `https://www.netflix.com/search?q=${q}`,
  "Prime Video": (q) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${q}`,
  "Disney+ Hotstar": (q) => `https://www.hotstar.com/in/explore?search_query=${q}`,
  "Apple TV+": (q) => `https://tv.apple.com/in/search?term=${q}`,
  "Crunchyroll": (q) => `https://www.crunchyroll.com/search?q=${q}`,
  "Sony LIV": (q) => `https://www.sonyliv.com/search/${q}`,
  "Zee5": (q) => `https://www.zee5.com/search?q=${q}`,
  "HBO Max": (q) => `https://play.max.com/search?q=${q}`,
  "Theatres": (q) => `https://in.bookmyshow.com/explore/movies?q=${q}`,
};

export function getPlatformDirectUrl(platformName, title, existingLinks = {}, fallbackWatchUrl = null) {
  if (existingLinks?.[platformName]) return existingLinks[platformName];
  if (fallbackWatchUrl) return fallbackWatchUrl;
  const builder = DIRECT_PLATFORM_SEARCH[platformName];
  return builder ? builder(encodeURIComponent(title)) : null;
}

export function normalizeProviderName(rawName) {
  if (!rawName) return null;
  if (PROVIDER_NORMALIZE[rawName]) return PROVIDER_NORMALIZE[rawName];
  const lower = rawName.toLowerCase();
  if (lower.includes("netflix")) return "Netflix";
  if (lower.includes("prime video") || lower.includes("amazon")) return "Prime Video";
  if (lower.includes("hotstar") || lower.includes("disney")) return "Disney+ Hotstar";
  if (lower.includes("apple tv")) return "Apple TV+";
  if (lower.includes("crunchyroll")) return "Crunchyroll";
  if (lower.includes("sony")) return "Sony LIV";
  if (lower.includes("zee5")) return "Zee5";
  if (lower.includes("max") || lower.includes("hbo")) return "HBO Max";
  return rawName;
}

export function parseReleaseDate(dateStr) {
  if (!dateStr || dateStr === "N/A" || dateStr === "TBA") return null;
  const cleaned = String(dateStr).replace(/\s*\([^)]*\)/g, "").trim();
  const parsed = new Date(cleaned);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function getDynamicStatus(movie) {
  if (!movie) return "released";
  const parsed = parseReleaseDate(movie.releaseDate);
  if (!parsed) return movie.status || "released";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  parsed.setHours(0, 0, 0, 0);

  return parsed <= today ? "released" : "upcoming";
}

export function getDynamicMeta(movie) {
  const status = getDynamicStatus(movie);
  if (status === "released" && (!movie.meta || movie.meta.toLowerCase() === "upcoming")) {
    return movie.runtime && movie.runtime !== "TBA" ? movie.runtime : "Released";
  }
  return movie.meta;
}

export function formatDisplayDate(isoOrRawDate) {
  const d = parseReleaseDate(isoOrRawDate);
  if (!d) return isoOrRawDate;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// Fetches live release status + exact Indian OTT availability (Netflix, Prime Video, JioHotstar, Sony LIV, Zee5, Apple TV+, etc.)
export async function fetchIndiaLiveMetadata(movie) {
  if (!API_KEY || !movie?.title) return null;

  const isTv = movie.type === "show" || movie.type === "anime";
  const mediaType = isTv ? "tv" : "movie";

  try {
    let tmdbId = null;

    if (movie.imdbID) {
      const findRes = await fetch(
        `${TMDB_BASE}/find/${movie.imdbID}?api_key=${API_KEY}&external_source=imdb_id`
      );
      const findData = await findRes.json();
      const match = isTv ? findData.tv_results?.[0] : findData.movie_results?.[0];
      if (match) tmdbId = match.id;
    }

    if (!tmdbId) {
      const yearParam = movie.year
        ? isTv
          ? `&first_air_date_year=${movie.year}`
          : `&year=${movie.year}`
        : "";
      const searchRes = await fetch(
        `${TMDB_BASE}/search/${mediaType}?api_key=${API_KEY}&query=${encodeURIComponent(movie.title)}${yearParam}`
      );
      const searchData = await searchRes.json();
      let best = searchData.results?.[0];

      // Retry without year filter if no result matched exact year
      if (!best && yearParam) {
        const fallbackRes = await fetch(
          `${TMDB_BASE}/search/${mediaType}?api_key=${API_KEY}&query=${encodeURIComponent(movie.title)}`
        );
        const fallbackData = await fallbackRes.json();
        best = fallbackData.results?.[0];
      }
      if (best) tmdbId = best.id;
    }

    if (!tmdbId) return null;

    const appendFields = isTv
      ? "watch/providers,content_ratings"
      : "watch/providers,release_dates";
    const detailRes = await fetch(
      `${TMDB_BASE}/${mediaType}/${tmdbId}?api_key=${API_KEY}&append_to_response=${appendFields}`
    );
    const details = await detailRes.json();

    // Check India-specific theatrical/digital release date first, then global date
    let rawDate = isTv ? details.first_air_date : details.release_date;
    if (!isTv && details.release_dates?.results) {
      const inEntry = details.release_dates.results.find((r) => r.iso_3166_1 === "IN");
      const inDates = inEntry?.release_dates
        ?.map((d) => d.release_date)
        ?.filter(Boolean)
        ?.sort();
      if (inDates?.length) {
        rawDate = inDates[0];
      }
    }

    // Extract Indian (IN) streaming + rent + buy providers
    const inProviders = details["watch/providers"]?.results?.IN || {};
    const combinedRaw = [
      ...(inProviders.flatrate || []),
      ...(inProviders.free || []),
      ...(inProviders.ads || []),
      ...(inProviders.rent || []),
      ...(inProviders.buy || []),
    ];

    const detectedPlatforms = Array.from(
      new Set(combinedRaw.map((p) => normalizeProviderName(p.provider_name)).filter(Boolean))
    );

    const formattedDate = rawDate ? formatDisplayDate(rawDate) : movie.releaseDate;
    const updatedStatus = getDynamicStatus({ ...movie, releaseDate: formattedDate });

    // If now released and on OTT in India, prefer OTT platforms; if newly released without OTT yet, keep Theatres
    let finalPlatforms = detectedPlatforms;
    if (finalPlatforms.length === 0) {
      const existing = Array.isArray(movie.platform)
        ? movie.platform
        : movie.platform && movie.platform !== "TBA"
        ? [movie.platform]
        : [];
      finalPlatforms = updatedStatus === "released" && existing.length === 0 ? ["Theatres"] : existing;
    }

    const platformLinks = { ...(movie.platformLinks || {}) };
    finalPlatforms.forEach((plat) => {
      if (!platformLinks[plat]) {
        platformLinks[plat] = getPlatformDirectUrl(
          plat,
          movie.title,
          platformLinks,
          finalPlatforms.length === 1 ? movie.watchUrl : null
        );
      }
    });

    return {
      status: updatedStatus,
      releaseDate: formattedDate,
      platform: finalPlatforms.length > 0 ? finalPlatforms : movie.platform,
      platformLinks,
      justWatchLink: inProviders.link || null,
      runtime:
        !isTv && details.runtime
          ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
          : movie.runtime,
    };
  } catch (err) {
    console.error("TMDB India watch provider fetch failed:", err);
    return null;
  }
}