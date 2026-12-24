import { preconnect, preload } from "react-dom";
import { site } from "@/lib/site";

export const GOOGLE_SIGN_IN_SCRIPT = "https://accounts.google.com/gsi/client";

/**
 * Call while rendering a sign-in page on the server. The page's HTML then starts
 * the download, instead of our own code starting it once it has loaded.
 */
export function preloadGoogleSignIn() {
  if (!site.googleClientId) return;
  preconnect("https://accounts.google.com");
  preload(GOOGLE_SIGN_IN_SCRIPT, { as: "script" });
}
