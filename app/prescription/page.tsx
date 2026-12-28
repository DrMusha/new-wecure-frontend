"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, FileUp, Images, Lock, MessageCircle, ShieldCheck, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AuthMessage } from "@/components/auth-message";
import { getAuthToken } from "@/lib/session";
import { uploadPrescription } from "@/lib/backend";
import { customerError, isSessionExpired } from "@/lib/customer-errors";
import { clearPrescriptionDraft, getPrescriptionDraft, savePrescriptionDraft } from "@/lib/prescription-draft";
import { site } from "@/lib/site";

// Leaves room for the rest of the upload within the backend's 10 MB limit.
const MAX_BYTES = 10 * 1024 * 1024 - 64 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

const steps = [
  { title: "Upload a photo", text: "Make sure the doctor's name, your name, the medicines and the date are clear." },
  { title: "Pharmacist review", text: "A licensed WeCure pharmacist checks your prescription and confirms availability and price." },
  { title: "Pay and receive", text: "Approve payment on your phone, then get delivery or collect from a branch." },
];

export default function PrescriptionPage() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const restored = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const showFile = useCallback((next: File) => {
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }, []);

  const signIn = useCallback(async (chosen: File) => {
    await savePrescriptionDraft(chosen);
    router.push("/auth/login?next=/prescription");
  }, [router]);

  const upload = useCallback(async (chosen: File) => {
    const token = getAuthToken();
    setError(null);
    setUploading(true);
    try {
      if (!token) {
        await signIn(chosen);
        return;
      }
      const { id } = await uploadPrescription(token, chosen);
      if (!id) throw new Error();
      await clearPrescriptionDraft();
      window.sessionStorage.setItem("wecurePrescriptionId", id);
      router.push(`/bag?prescriptionId=${encodeURIComponent(id)}`);
    } catch (uploadError) {
      if (isSessionExpired(uploadError)) await signIn(chosen);
      else setError(customerError(uploadError, "We couldn't upload your prescription. Please try again."));
    } finally {
      setUploading(false);
    }
  }, [router, signIn]);

  // Back from signing in or creating an account: carry on with the photo already chosen.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    void getPrescriptionDraft().then((draft) => {
      if (!draft) return;
      showFile(draft);
      if (getAuthToken()) void upload(draft);
    });
  }, [showFile, upload]);

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0];
    // Lets the same photo be chosen again after it was removed.
    event.target.value = "";
    setError(null);
    if (!next) return;
    if (!ACCEPTED.includes(next.type)) { setError("That file can't be used. Please choose a JPG, PNG or WEBP photo."); return; }
    if (next.size > MAX_BYTES) { setError("That photo is larger than 10 MB. Please choose a smaller one."); return; }
    showFile(next);
  }

  function clearFile() {
    setFile(null);
    setPreview(null);
    void clearPrescriptionDraft();
  }

  function continueFlow() {
    if (!file) { setError("Choose a photo of your prescription first."); return; }
    void upload(file);
  }

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page grid gap-10 py-8 sm:py-12 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <div className="min-w-0">
          <p className="eyebrow">Prescription service</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Upload your prescription</h1>
          <p className="mt-2 max-w-xl text-ink-700">Send us a photo of your prescription. A pharmacist will review it and help you complete your order.</p>

          <div className="mt-6">
            {/* `capture` opens the camera on phones, so the gallery needs an input without it. */}
            <input ref={cameraRef} type="file" accept={ACCEPTED.join(",")} capture="environment" className="hidden" aria-hidden="true" tabIndex={-1} onChange={selectFile} />
            <input ref={galleryRef} type="file" accept={ACCEPTED.join(",")} className="hidden" aria-hidden="true" tabIndex={-1} onChange={selectFile} />
            {preview ? (
              <div className="card flex items-center gap-4 p-4">
                <Image src={preview} alt="Your prescription" width={96} height={96} unoptimized className="h-24 w-24 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Photo ready</p>
                  <p className="mt-0.5 truncate text-sm text-ink-700">{file?.name}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <button type="button" onClick={() => cameraRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"><Camera className="h-3.5 w-3.5" aria-hidden="true" /> Take another photo</button>
                    <button type="button" onClick={() => galleryRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"><Images className="h-3.5 w-3.5" aria-hidden="true" /> Choose from gallery</button>
                  </div>
                </div>
                <button type="button" onClick={clearFile} disabled={uploading} className="rounded-full p-2 text-ink-700 hover:bg-sand-100" aria-label="Remove photo"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-6 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm"><FileUp className="h-6 w-6" aria-hidden="true" /></span>
                <p className="mt-4 text-base font-semibold">Add a photo of your prescription</p>
                <div className="mt-4 grid w-full max-w-md gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => cameraRef.current?.click()} className="btn-primary h-12"><Camera className="h-4 w-4" aria-hidden="true" /> Take a photo</button>
                  <button type="button" onClick={() => galleryRef.current?.click()} className="btn-secondary h-12"><Images className="h-4 w-4" aria-hidden="true" /> Choose from gallery</button>
                </div>
                <p className="mt-3 text-sm text-ink-700">JPG, PNG or WEBP, up to 10 MB</p>
              </div>
            )}
          </div>

          {error ? <div className="mt-4"><AuthMessage tone="error">{error}</AuthMessage></div> : null}

          <button type="button" onClick={continueFlow} disabled={uploading || !file} className="btn-primary mt-6 h-12 w-full text-base sm:w-auto sm:px-8">
            {uploading ? "Uploading securely…" : "Continue"}
          </button>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Your prescription is stored securely and only seen by our pharmacy team. If you need to sign in or create an account, we keep your photo.</p>

          <div className="mt-8 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm leading-6">
            <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <p>Prefer WhatsApp? <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline">Send your prescription photo to {site.phoneDisplay}</a> and our pharmacist will prepare your order.</p>
          </div>
        </div>

        <aside className="h-fit rounded-3xl bg-sand-50 p-6">
          <h2 className="font-semibold">How it works</h2>
          <ol className="mt-4 space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">{index + 1}</span>
                <span>
                  <span className="block text-sm font-semibold">{step.title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-ink-700">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-start gap-2 border-t border-sand-200 pt-4 text-xs leading-5 text-ink-700"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" /> Prescription-only medicines are dispensed only against a valid prescription, in line with pharmacy regulations.</p>
          <Link href="/products" className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline">Or keep shopping →</Link>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
