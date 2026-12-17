import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function saveAccountToCloud(account) {
  const userId = account.username.toLowerCase();
  await setDoc(doc(db, "users", userId), {
    ...account,
    usernameLower: userId,
    createdAt: account.createdAt || new Date().toISOString(),
  });
  await setDoc(
    doc(db, "userActivity", userId),
    {
      watchlist: [],
      watched: [],
      interested: [],
      collections: [
        { id: "watch-later", name: "Watch Later", isPublic: false, items: [] },
      ],
      userVerdicts: {},
      ratedOrder: [],
    },
    { merge: true }
  );
}

export async function updateUserProfileInCloud(username, updates) {
  if (!username) return;
  const userId = username.toLowerCase();
  await setDoc(doc(db, "users", userId), updates, { merge: true });
}

export async function findAccountInCloud(identifier) {
  const trimmed = identifier.trim();
  const lower = trimmed.toLowerCase();

  const directSnap = await getDoc(doc(db, "users", lower));
  if (directSnap.exists()) return directSnap.data();

  const q = query(collection(db, "users"), where("mobile", "==", trimmed));
  const querySnap = await getDocs(q);
  if (!querySnap.empty) return querySnap.docs[0].data();

  return null;
}

export async function checkAccountExistsInCloud({ mobile, username }) {
  if (username) {
    const userSnap = await getDoc(doc(db, "users", username.trim().toLowerCase()));
    if (userSnap.exists()) return "username";
  }
  if (mobile) {
    const q = query(collection(db, "users"), where("mobile", "==", mobile.trim()));
    const snap = await getDocs(q);
    if (!snap.empty) return "mobile";
  }
  return null;
}

export async function fetchUserActivityFromCloud(userKey) {
  if (!userKey || userKey === "__guest__") return null;
  const snap = await getDoc(doc(db, "userActivity", userKey.toLowerCase()));
  return snap.exists() ? snap.data() : null;
}

export async function syncUserActivityToCloud(userKey, activity) {
  if (!userKey || userKey === "__guest__") return;
  await setDoc(doc(db, "userActivity", userKey.toLowerCase()), activity, { merge: true });
}

export async function fetchAllPublicReviewsFromCloud() {
  const snap = await getDocs(collection(db, "reviews"));
  const result = {};
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    if (Array.isArray(data.items)) {
      result[docSnap.id] = data.items;
    }
  });
  return result;
}

export async function postReviewToCloud(movieId, reviewObj) {
  const ref = doc(db, "reviews", movieId);
  try {
    await updateDoc(ref, { items: arrayUnion(reviewObj) });
  } catch {
    await setDoc(ref, { items: [reviewObj] });
  }
}