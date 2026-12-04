"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Check, KeyRound, LocateFixed, LogOut, Mail, MapPin, UserRound } from "lucide-react";
import { AuthMessage } from "@/components/auth-message";
import { getInitials, useSignOut } from "@/components/account/account-sidebar";
import { Input } from "@/components/ui/input";
import { getDeliveryDetails, saveDeliveryDetails, type DeliveryDetails } from "@/lib/backend";
import { site } from "@/lib/site";
import { getAuthToken, getAuthUser, type AuthUser } from "@/lib/session";

type AddressForm = { address: string; city: string; state: string; country: string; phoneNumber: string; latitude?: number; longitude?: number };

const emptyAddress: AddressForm = { address: "", city: "", state: "", country: "Zambia", phoneNumber: "" };

function hasAddress(details: AddressForm) {
  return Boolean(details.address.trim() || details.phoneNumber.trim());
}

export function ProfileClient() {
  const signOut = useSignOut();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [saved, setSaved] = useState<AddressForm>(emptyAddress);
  const [form, setForm] = useState<AddressForm>(emptyAddress);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error" | "neutral"; text: string } | null>(null);

  useEffect(() => {
    setUser(getAuthUser());
    const token = getAuthToken();
    if (!token) return;
    getDeliveryDetails(token)
      .then((details: DeliveryDetails) => {
        const value: AddressForm = {
          address: details?.address || "",
          city: details?.city || "",
          state: details?.state || "",
          country: details?.country || "Zambia",
          phoneNumber: details?.phoneNumber || "",
          latitude: details?.latitude || undefined,
          longitude: details?.longitude || undefined,
        };
        setSaved(value);
        setForm(value);
        setEditing(!hasAddress(value));
      })
      .catch(() => setEditing(true))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof AddressForm>(key: K, value: AddressForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function useLocation() {
    if (!navigator.geolocation) {
      setMessage({ tone: "error", text: "This browser can't share your location. Please type your address." });
      return;
    }
    setLocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({
          ...current,
          address: current.address.trim() ? current.address : `GPS location: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        setMessage({ tone: "neutral", text: "Location added. Add a landmark so our rider can find you." });
        setLocating(false);
      },
      () => {
        setMessage({ tone: "error", text: "We couldn't get your location. Please type your address." });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = getAuthToken();
    if (!token) return;
    if (form.phoneNumber.replace(/\D/g, "").length < 9) {
      setMessage({ tone: "error", text: "Please enter a mobile number we can call, for example 0977 000 000." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await saveDeliveryDetails(token, { ...form, address: form.address.trim(), city: form.city.trim(), state: form.state.trim(), phoneNumber: form.phoneNumber.trim() });
      setSaved(form);
      setEditing(false);
      setMessage({ tone: "success", text: "Address saved. We'll use it at checkout." });
    } catch {
      setMessage({ tone: "error", text: "We couldn't save your address. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
      <div className="space-y-5">
        <section className="card p-5 sm:p-6" aria-labelledby="account-details">
          <h2 id="account-details" className="flex items-center gap-2 font-semibold text-ink-950"><UserRound className="h-4 w-4 text-brand-600" aria-hidden="true" /> Account details</h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white" aria-hidden="true">{getInitials(user)}</span>
            <dl className="min-w-0 space-y-1 text-sm">
              <div><dt className="sr-only">Name</dt><dd className="truncate text-base font-semibold text-ink-950">{user?.name || "Not set"}</dd></div>
              <div><dt className="sr-only">Email</dt><dd className="flex items-center gap-1.5 truncate text-ink-700"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{user?.email}</dd></div>
            </dl>
          </div>
          <p className="mt-4 text-sm text-ink-700">
            Need to change your name or email? <a href={`${site.whatsapp}?text=${encodeURIComponent("Hi WeCure, I'd like to update the name or email on my account.")}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">Message us</a> and we&apos;ll update it for you.
          </p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="delivery-address">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="delivery-address" className="flex items-center gap-2 font-semibold text-ink-950"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" /> Delivery address</h2>
              <p className="mt-1 text-sm text-ink-700">We fill this in for you at checkout.</p>
            </div>
            {!editing && !loading ? <button type="button" onClick={() => { setEditing(true); setMessage(null); }} className="btn-secondary h-9 shrink-0 py-0">Edit</button> : null}
          </div>

          {message ? <div className="mt-4"><AuthMessage tone={message.tone}>{message.text}</AuthMessage></div> : null}

          {loading ? (
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-sand-100" />
          ) : !editing ? (
            <address className="mt-4 rounded-xl bg-sand-50 p-4 text-sm not-italic leading-6 text-ink-950">
              {saved.address ? <span className="block font-medium">{saved.address}</span> : null}
              {[saved.city, saved.state, saved.country].filter(Boolean).join(", ") ? <span className="block text-ink-700">{[saved.city, saved.state, saved.country].filter(Boolean).join(", ")}</span> : null}
              {saved.phoneNumber ? <span className="block text-ink-700">{saved.phoneNumber}</span> : null}
              {saved.latitude ? <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><Check className="h-3.5 w-3.5" aria-hidden="true" /> Map location saved</span> : null}
            </address>
          ) : (
            <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 space-y-4">
              <div>
                <label htmlFor="profile-phone" className="field-label">Mobile number</label>
                <Input id="profile-phone" value={form.phoneNumber} onChange={(e) => update("phoneNumber", e.target.value)} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" required />
                <p className="mt-1.5 text-xs text-ink-700">Our pharmacist or rider calls this number about your orders.</p>
              </div>
              <div>
                <div className="flex items-end justify-between gap-2">
                  <label htmlFor="profile-address" className="field-label">Street address or landmark</label>
                  <button type="button" onClick={useLocation} disabled={locating} className="mb-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline disabled:opacity-60">
                    {form.latitude ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />}
                    {locating ? "Finding you…" : form.latitude ? "Location added" : "Use my location"}
                  </button>
                </div>
                <Input id="profile-address" value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="e.g. Plot 12, Great East Road, near Arcades" autoComplete="street-address" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-city" className="field-label">City or town</label>
                  <Input id="profile-city" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="e.g. Ndola" autoComplete="address-level2" />
                </div>
                <div>
                  <label htmlFor="profile-province" className="field-label">Province</label>
                  <Input id="profile-province" value={form.state} onChange={(e) => update("state", e.target.value)} placeholder="e.g. Copperbelt" autoComplete="address-level1" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving…" : "Save address"}</button>
                {hasAddress(saved) ? <button type="button" onClick={() => { setForm(saved); setEditing(false); setMessage(null); }} className="btn-ghost">Cancel</button> : null}
              </div>
            </form>
          )}
        </section>
      </div>

      <div className="space-y-5">
        <section className="card p-5" aria-labelledby="security">
          <h2 id="security" className="flex items-center gap-2 font-semibold text-ink-950"><KeyRound className="h-4 w-4 text-brand-600" aria-hidden="true" /> Password</h2>
          <p className="mt-1 text-sm text-ink-700">We&apos;ll email you a code to set a new password.</p>
          <Link href="/auth/reset" className="btn-secondary mt-4 w-full">Change password</Link>
        </section>
        <section className="card p-5" aria-labelledby="sign-out">
          <h2 id="sign-out" className="font-semibold text-ink-950">Sign out</h2>
          <p className="mt-1 text-sm text-ink-700">Using a shared phone or computer? Sign out when you&apos;re done.</p>
          <button type="button" onClick={signOut} className="btn-secondary mt-4 w-full hover:border-red-200 hover:bg-red-50 hover:text-red-700"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>
        </section>
      </div>
    </div>
  );
}
