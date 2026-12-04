/** Small helpers so pages can offer a smart "back" that keeps filters and scroll position. */

const LAST_LIST_KEY = "wecure:last-list";
const PREVIOUS_KEY = "wecure:previous-url";
const DEPTH_KEY = "wecure:nav-depth";

function storage() {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function isListingPath(pathname: string) {
  return pathname === "/products" || pathname.startsWith("/categories/") || pathname === "/search";
}

export function rememberVisit(url: string, previous: string | null) {
  const store = storage();
  if (!store) return;
  const pathname = url.split("?")[0];
  if (isListingPath(pathname)) store.setItem(LAST_LIST_KEY, url);
  if (previous) {
    store.setItem(PREVIOUS_KEY, previous);
    store.setItem(DEPTH_KEY, String(Number(store.getItem(DEPTH_KEY) || "0") + 1));
  }
}

/** The shop listing (with its filters and page) the visitor last looked at. */
export function getLastListing() {
  return storage()?.getItem(LAST_LIST_KEY) || null;
}

/** The in-app page the visitor came from, if any. */
export function getPreviousUrl() {
  return storage()?.getItem(PREVIOUS_KEY) || null;
}

/** True when there is an earlier page from this site in the tab's history, so history.back() stays on the site. */
export function canGoBackInApp() {
  return Number(storage()?.getItem(DEPTH_KEY) || "0") > 0;
}
