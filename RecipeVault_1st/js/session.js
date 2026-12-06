import * as api from "./serverApi.js";
import { state } from "./appState.js";
import { STORAGE_META_KEY } from "./config.js";

export async function checkAuthData() {
  try {
    const auth = await api.getAuthData();
    if (Number.isInteger(auth.uid)) state.currentAuthor = auth.uid;

    if (auth.sessionIsValid === false) {
      api.reportAuthExpired();
      return false;
    }

    const savedStr = localStorage.getItem(STORAGE_META_KEY);
    const saved = savedStr ? JSON.parse(savedStr) : null;
    const userChanged = saved && (saved.uid ? auth.uid !== saved.uid : auth.email !== saved.email);
    if (userChanged) localStorage.clear();
    if (!saved || userChanged || !saved.uid) {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(auth));
    }
    return true;
  } catch (error) {
    if (error instanceof api.AuthExpiredError) return false;  // handler already ran
    console.log(error.message);
  }
}
