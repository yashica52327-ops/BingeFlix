import { configureStore, createSlice } from "@reduxjs/toolkit";
import { TITLES } from "../data/catalog";
import { getUserKey, DEFAULT_WATCH_LATER_COLLECTION } from "../utils/helpers";
import { getDynamicStatus, getDynamicMeta } from "../services/tmdb";
import { syncUserActivityToCloud, postReviewToCloud, updateUserProfileInCloud } from "../services/firebase";

/* ============================== REDUX TOOLKIT SETUP ============================== */

const loadInitialState = () => {
  try {
    return {
      accounts: JSON.parse(localStorage.getItem("bingeflix_accounts") || "[]"),
      user: JSON.parse(localStorage.getItem("bingeflix_current_user") || "null"),
      userActivity: JSON.parse(localStorage.getItem("bingeflix_user_activity") || "{}"),
      publicReviews: JSON.parse(localStorage.getItem("bingeflix_public_reviews") || "{}"),
      dynamicTitles: {},
    };
  } catch {
    return {
      accounts: [],
      user: null,
      userActivity: {},
      publicReviews: {},
      dynamicTitles: {},
    };
  }
};

const ensureUserBucket = (state, key) => {
  if (!state.userActivity[key]) {
    state.userActivity[key] = {
      watchlist: [],
      watched: [],
      interested: [],
      collections: [{ ...DEFAULT_WATCH_LATER_COLLECTION, items: [] }],
      userVerdicts: {},
      ratedOrder: [],
    };
  } else {
    const bucket = state.userActivity[key];
    if (!Array.isArray(bucket.watchlist)) bucket.watchlist = [];
    if (!Array.isArray(bucket.watched)) bucket.watched = [];
    if (!Array.isArray(bucket.interested)) bucket.interested = [];
    if (!Array.isArray(bucket.collections) || bucket.collections.length === 0) {
      bucket.collections = [{ ...DEFAULT_WATCH_LATER_COLLECTION, items: [...bucket.watchlist] }];
    } else if (!bucket.collections.some((c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later")) {
      bucket.collections.unshift({ ...DEFAULT_WATCH_LATER_COLLECTION, items: [...bucket.watchlist] });
    }
    if (!bucket.userVerdicts) bucket.userVerdicts = {};
    if (!Array.isArray(bucket.ratedOrder)) bucket.ratedOrder = [];
  }
};

const bingeFlixSlice = createSlice({
  name: "bingeflix",
  initialState: loadInitialState(),
  reducers: {
    hydrateCloudState(state, action) {
      const { userKey, activity, publicReviews } = action.payload;
      if (userKey && activity) {
        ensureUserBucket(state, userKey);
        const target = state.userActivity[userKey];
        target.watchlist = Array.isArray(activity.watchlist) ? activity.watchlist : target.watchlist;
        target.watched = Array.isArray(activity.watched) ? activity.watched : target.watched;
        target.interested = Array.isArray(activity.interested) ? activity.interested : target.interested;
        if (Array.isArray(activity.collections) && activity.collections.length > 0) {
          target.collections = activity.collections;
        }
        target.userVerdicts = activity.userVerdicts || target.userVerdicts;
        target.ratedOrder = Array.isArray(activity.ratedOrder) ? activity.ratedOrder : target.ratedOrder;
      }
      if (publicReviews) {
        state.publicReviews = publicReviews;
      }
    },
    cacheDynamicTitles(state, action) {
      action.payload.forEach((item) => {
        if (item?.id) {
          const base = TITLES.find((m) => m.id === item.id) || {};
          const merged = {
            ...base,
            ...(state.dynamicTitles[item.id] || {}),
            ...item,
          };
          merged.status = getDynamicStatus(merged);
          merged.meta = getDynamicMeta(merged);
          state.dynamicTitles[item.id] = merged;
        }
      });
    },
    toggleWatchlist(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const idx = bucket.watchlist.indexOf(id);
      const watchLaterCol = bucket.collections.find(
        (c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later"
      );

      if (idx >= 0) {
        bucket.watchlist.splice(idx, 1);
        if (watchLaterCol) {
          watchLaterCol.items = watchLaterCol.items.filter((x) => x !== id);
        }
      } else {
        bucket.watchlist.push(id);
        if (watchLaterCol && !watchLaterCol.items.includes(id)) {
          watchLaterCol.items.push(id);
        }
      }
    },
    toggleWatched(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const list = state.userActivity[key].watched;
      const idx = list.indexOf(id);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(id);
      }
    },
    toggleInterested(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const idx = bucket.interested.indexOf(id);
      if (idx >= 0) {
        bucket.interested.splice(idx, 1);
        bucket.watchlist = bucket.watchlist.filter((x) => x !== id);
      } else {
        bucket.interested.push(id);
        if (!bucket.watchlist.includes(id)) {
          bucket.watchlist.push(id);
        }
      }
    },
    createCollection(state, action) {
      const { name, isPublic = false, initialMovieId = null } = action.payload;
      const trimmed = (name || "").trim();
      if (!trimmed) return;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const exists = bucket.collections.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        if (initialMovieId && !exists.items.includes(initialMovieId)) {
          exists.items.push(initialMovieId);
        }
        return;
      }
      bucket.collections.push({
        id: `col-${Date.now()}`,
        name: trimmed,
        isPublic: Boolean(isPublic),
        items: initialMovieId ? [initialMovieId] : [],
      });
    },
    toggleTitleInCollection(state, action) {
      const { collectionId, movieId } = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const col = bucket.collections.find((c) => c.id === collectionId);
      if (!col) return;
      const idx = col.items.indexOf(movieId);
      if (idx >= 0) {
        col.items.splice(idx, 1);
        if (col.id === "watch-later") {
          bucket.watchlist = bucket.watchlist.filter((x) => x !== movieId);
        }
      } else {
        col.items.push(movieId);
        if (col.id === "watch-later" && !bucket.watchlist.includes(movieId)) {
          bucket.watchlist.push(movieId);
        }
      }
    },
    toggleCollectionVisibility(state, action) {
      const collectionId = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const col = state.userActivity[key].collections.find((c) => c.id === collectionId);
      if (col) {
        col.isPublic = !col.isPublic;
      }
    },
    deleteCollection(state, action) {
      const collectionId = action.payload;
      if (collectionId === "watch-later") return;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].collections = state.userActivity[key].collections.filter(
        (c) => c.id !== collectionId
      );
    },
    rateTitle(state, action) {
      const { id, verdict } = action.payload;
      const movie = state.dynamicTitles[id] || TITLES.find((m) => m.id === id);
      if (getDynamicStatus(movie) === "upcoming") return;

      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].userVerdicts[id] = verdict;
      if (!state.userActivity[key].watched.includes(id)) {
        state.userActivity[key].watched.push(id);
      }

      const order = state.userActivity[key].ratedOrder;
      const idx = order.indexOf(id);
      if (idx >= 0) {
        order.splice(idx, 1);
      }
      order.push(id);
    },
    postReview(state, action) {
      const { movieId, text, verdict, author } = action.payload;
      const movie = state.dynamicTitles[movieId] || TITLES.find((m) => m.id === movieId);
      if (getDynamicStatus(movie) === "upcoming") return;

      if (!state.publicReviews[movieId]) {
        state.publicReviews[movieId] = [];
      }
      state.publicReviews[movieId].unshift({
        user: `@${author}`,
        verdict,
        text,
        createdAt: new Date().toISOString(),
      });

      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].userVerdicts[movieId] = verdict;
      if (!state.userActivity[key].watched.includes(movieId)) {
        state.userActivity[key].watched.push(movieId);
      }
      const order = state.userActivity[key].ratedOrder;
      const idx = order.indexOf(movieId);
      if (idx >= 0) {
        order.splice(idx, 1);
      }
      order.push(movieId);
    },
    registerAccount(state, action) {
      const payload = {
        ...action.payload,
        createdAt: action.payload.createdAt || new Date().toISOString(),
      };
      state.accounts.push(payload);
      state.user = payload;
      const key = getUserKey(payload);
      ensureUserBucket(state, key);
    },
    updateUserProfile(state, action) {
      if (!state.user) return;
      state.user = { ...state.user, ...action.payload };
      const idx = state.accounts.findIndex(
        (a) => a.username.toLowerCase() === state.user.username.toLowerCase()
      );
      if (idx >= 0) {
        state.accounts[idx] = state.user;
      }
    },
    setCurrentUser(state, action) {
      state.user = action.payload;
      const key = getUserKey(action.payload);
      ensureUserBucket(state, key);
    },
    signOut(state) {
      state.user = null;
    },
  },
});

export const {
  hydrateCloudState,
  cacheDynamicTitles,
  toggleWatchlist,
  toggleWatched,
  toggleInterested,
  createCollection,
  toggleTitleInCollection,
  toggleCollectionVisibility,
  deleteCollection,
  rateTitle,
  postReview,
  registerAccount,
  updateUserProfile,
  setCurrentUser,
  signOut,
} = bingeFlixSlice.actions;

const CLOUD_SYNC_ACTIONS = new Set([
  "bingeflix/toggleWatchlist",
  "bingeflix/toggleWatched",
  "bingeflix/toggleInterested",
  "bingeflix/createCollection",
  "bingeflix/toggleTitleInCollection",
  "bingeflix/toggleCollectionVisibility",
  "bingeflix/deleteCollection",
  "bingeflix/rateTitle",
  "bingeflix/postReview",
]);

const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  const state = storeApi.getState().bingeflix;

  try {
    localStorage.setItem("bingeflix_accounts", JSON.stringify(state.accounts));
    localStorage.setItem("bingeflix_user_activity", JSON.stringify(state.userActivity));
    localStorage.setItem("bingeflix_public_reviews", JSON.stringify(state.publicReviews));
    if (state.user) {
      localStorage.setItem("bingeflix_current_user", JSON.stringify(state.user));
    } else {
      localStorage.removeItem("bingeflix_current_user");
    }
  } catch (err) {
    console.error("Redux failed syncing to localStorage:", err);
  }

  const userKey = getUserKey(state.user);
  if (state.user && CLOUD_SYNC_ACTIONS.has(action.type)) {
    syncUserActivityToCloud(userKey, state.userActivity[userKey]).catch((err) =>
      console.error("Firestore activity sync error:", err)
    );
  }

  if (action.type === "bingeflix/postReview") {
    const { movieId, text, verdict, author } = action.payload;
    postReviewToCloud(movieId, {
      user: `@${author}`,
      verdict,
      text,
      createdAt: new Date().toISOString(),
    }).catch((err) => console.error("Firestore review sync error:", err));
  }

  if (action.type === "bingeflix/updateUserProfile" && state.user) {
    updateUserProfileInCloud(state.user.username, state.user).catch((err) =>
      console.error("Firestore profile update error:", err)
    );
  }

  return result;
};

export const store = configureStore({
  reducer: {
    bingeflix: bingeFlixSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistenceMiddleware),
});
