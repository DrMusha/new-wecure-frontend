"use client";

/* eslint-disable @typescript-eslint/no-explicit-any -- Google Maps is loaded at runtime without its type package. */
import { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";

export type PickedLocation = { latitude: number; longitude: number; label?: string };

declare global {
  interface Window {
    google?: any;
    __wecureMapsReady?: () => void;
    __wecureMapsLoading?: Promise<void>;
    gm_authFailure?: () => void;
  }
}

const LUSAKA_CENTRE = { lat: -15.4167, lng: 28.2833 };

/** Loads the Maps JavaScript API once per page, with the Places library for search. */
function loadGoogleMaps(apiKey: string): Promise<void> {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (window.__wecureMapsLoading) return window.__wecureMapsLoading;
  window.__wecureMapsLoading = new Promise<void>((resolve, reject) => {
    window.__wecureMapsReady = () => resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&loading=async&region=ZM&callback=__wecureMapsReady`;
    script.async = true;
    script.onerror = () => {
      window.__wecureMapsLoading = undefined;
      script.remove();
      reject(new Error("Google Maps could not be loaded."));
    };
    document.head.appendChild(script);
  });
  return window.__wecureMapsLoading;
}

/**
 * A Google map with a draggable pin. Customers tap the map, drag the pin or
 * search for a place; every move reports the pin's coordinates.
 */
export function LocationPicker({ apiKey, value, onChange }: { apiKey: string; value?: PickedLocation; onChange: (location: PickedLocation) => void }) {
  const mapElement = useRef<HTMLDivElement>(null);
  const searchElement = useRef<HTMLInputElement>(null);
  const map = useRef<any>(null);
  const marker = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [searchReady, setSearchReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    // Google calls this when the key is wrong or not allowed on this domain.
    window.gm_authFailure = () => {
      if (!cancelled) setStatus("failed");
    };
    loadGoogleMaps(apiKey)
      .then(async () => {
        if (cancelled || !mapElement.current) return;
        const google = window.google;
        const { Map } = await google.maps.importLibrary("maps");
        const { Marker } = await google.maps.importLibrary("marker");
        if (cancelled || !mapElement.current) return;
        const start = value ? { lat: value.latitude, lng: value.longitude } : LUSAKA_CENTRE;
        map.current = new Map(mapElement.current, {
          center: start,
          zoom: value ? 17 : 12,
          disableDefaultUI: true,
          zoomControl: true,
          // Two fingers move the map on phones, so one finger still scrolls the page.
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        marker.current = new Marker({ map: map.current, position: start, draggable: true, visible: Boolean(value) });

        const report = (position: any, label?: string) => {
          onChangeRef.current({ latitude: position.lat(), longitude: position.lng(), label });
        };
        marker.current.addListener("dragend", () => report(marker.current.getPosition()));
        map.current.addListener("click", (event: any) => {
          if (!event.latLng) return;
          marker.current.setPosition(event.latLng);
          marker.current.setVisible(true);
          report(event.latLng);
        });
        setStatus("ready");

        // Place search is a bonus: the pin works even if the key has no Places access.
        try {
          const places = await google.maps.importLibrary("places");
          if (cancelled || !searchElement.current || !places.Autocomplete) return;
          const autocomplete = new places.Autocomplete(searchElement.current, {
            componentRestrictions: { country: "zm" },
            fields: ["geometry", "name", "formatted_address"],
            // Prefer Lusaka results without hiding the rest of Zambia.
            bounds: { north: -15.2, south: -15.65, east: 28.6, west: 28.1 },
          });
          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            const location = place?.geometry?.location;
            if (!location) return;
            map.current.panTo(location);
            map.current.setZoom(17);
            marker.current.setPosition(location);
            marker.current.setVisible(true);
            report(location, place.name || place.formatted_address);
          });
          setSearchReady(true);
        } catch {
          setSearchReady(false);
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
    };
    // The map is created once; later pin moves come from `value` below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // Keep the pin in step when the location comes from "Use my current location".
  useEffect(() => {
    if (status !== "ready" || !value || !marker.current) return;
    const current = marker.current.getPosition();
    if (current && Math.abs(current.lat() - value.latitude) < 1e-7 && Math.abs(current.lng() - value.longitude) < 1e-7 && marker.current.getVisible()) return;
    const position = { lat: value.latitude, lng: value.longitude };
    marker.current.setPosition(position);
    marker.current.setVisible(true);
    map.current.panTo(position);
    map.current.setZoom(17);
  }, [status, value]);

  if (status === "failed") {
    return <p className="rounded-xl bg-sand-50 px-3 py-2 text-xs text-ink-700" role="status">The map couldn&apos;t load. Your address is enough, or use your current location below.</p>;
  }

  return (
    <div className="space-y-2">
      <div className={status === "ready" && !searchReady ? "hidden" : "relative"}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700" aria-hidden="true" />
        <input
          ref={searchElement}
          type="text"
          enterKeyHint="search"
          disabled={!searchReady}
          onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
          placeholder="Search location, e.g. East Park Mall"
          aria-label="Search the map"
          className="h-11 w-full rounded-xl border border-sand-300 bg-white pl-9 pr-3 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm"
        />
      </div>
      <div className="relative overflow-hidden rounded-xl border border-sand-200 bg-sand-50">
        <div ref={mapElement} className="h-72 w-full" role="application" aria-label="Map. Tap to place your delivery pin, then drag it to your exact spot." />
        {status === "loading" ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-ink-700">
            <MapPin className="mr-1.5 h-4 w-4 animate-pulse" aria-hidden="true" /> Loading map…
          </div>
        ) : null}
      </div>
      <p className="text-xs text-ink-700">Search or tap the map, then drag the pin to your gate or building. Use two fingers to move the map.</p>
    </div>
  );
}
