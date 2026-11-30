const STORAGE_KEY = "blog-view-token";

// Token per tab browser dipakai supaya efek React yang berjalan dua kali
// tidak menghitung pembacaan artikel dua kali.
export function getViewToken() {
  if (typeof window === "undefined") return "";

  let token = sessionStorage.getItem(STORAGE_KEY);

  if (!token) {
    token =
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(STORAGE_KEY, token);
  }

  return token;
}
