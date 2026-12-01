import * as api from "./api.js";
import { state } from "./state.js";
import { STORAGE_META_KEY } from "./config.js";

const RECHECK_MS = 30 * 60 * 1000;
let lastAuthCheck = 0;

export async function checkAuthData() {
  try {
    const auth = await api.getAuthData();
    lastAuthCheck = Date.now();
    if (Number.isInteger(auth.uid)) state.currentAuthor = auth.uid;

    const savedStr = localStorage.getItem(STORAGE_META_KEY);
    const saved = savedStr ? JSON.parse(savedStr) : null;

    if (saved && auth.sessionIsValid === false) {
      location.replace("login");
      return;
    }
    const userChanged = saved && (saved.uid ? auth.uid !== saved.uid : auth.email !== saved.email);
    if (userChanged) localStorage.clear();
    if (!saved || userChanged || !saved.uid) {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(auth));
    }
  } catch (error) {
    console.log(error.message);
  }
}

/** Replaces the needsCheckAuth flag plus setTimeout pair. */
export async function ensureSession() {
  if (Date.now() - lastAuthCheck < RECHECK_MS) return true;
  const auth = await api.getAuthData();
  if (auth.sessionIsValid) lastAuthCheck = Date.now();
  return !!auth.sessionIsValid;
}