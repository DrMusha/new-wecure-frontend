"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Activity, AlertTriangle, Check, ChevronLeft, HeartPulse, Lock, MessageCircle, Pill, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { AuthMessage } from "@/components/auth-message";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createMedicalCard, getMedicalCard, logBloodPressure, logSugarLevel, type MedicalCard } from "@/lib/backend";
import { customerError } from "@/lib/customer-errors";
import { site } from "@/lib/site";
import { getAuthToken, getAuthUser } from "@/lib/session";
import { cn } from "@/lib/utils";

const emptyForm = {
  name: "",
  email: "",
  phoneNumber: "",
  birthDate: "",
  gender: "",
  occupation: "",
  address: "",
  emergencyContactName: "",
  emergencyContact: "",
  allergies: "",
  currentMedication: "",
  hasDiabetes: false,
  hasHypertension: false,
  pastMedicalHistory: "",
  familyMedicalHistory: "",
  notes: "",
  disclosureConsent: false,
  privacyConsent: false,
  treatmentConsent: false,
};

type FormState = typeof emptyForm;

const updateLink = `${site.whatsapp}?text=${encodeURIComponent("Hi WeCure, I'd like to update my health card.")}`;

export function MedicalCardClient() {
  const [card, setCard] = useState<MedicalCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function load() {
    const token = getAuthToken();
    if (!token) return;
    try {
      const item = await getMedicalCard(token);
      setCard(item && (item.id || item.userId) ? item : null);
      setLoadError(null);
    } catch (error) {
      // Only offer a new card when there really is none, never because loading failed.
      if (error instanceof Error && /^not found/i.test(error.message)) setCard(null);
      else setLoadError(customerError(error, "We couldn't load your health card. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading your health card">
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (loadError && !card) {
    return (
      <div className="space-y-4">
        <AuthMessage tone="error">{loadError}</AuthMessage>
        {getAuthToken()
          ? <button type="button" onClick={() => { setLoading(true); void load(); }} className="btn-secondary">Try again</button>
          : <Link href="/auth/login?next=/medical-card" className="btn-primary">Sign in</Link>}
      </div>
    );
  }

  if (!card) return <HealthCardSetup onCreated={setCard} />;

  return (
    <div className="space-y-5">
      <HealthCardSummary card={card} />
      <Readings card={card} onLogged={() => void load()} />
    </div>
  );
}

/* ---------- Summary (card exists) ---------- */

function HealthCardSummary({ card }: { card: MedicalCard }) {
  const conditions = [card.hasDiabetes ? "Diabetes" : null, card.hasHypertension ? "High blood pressure" : null].filter(Boolean) as string[];
  const age = card.birthDate ? Math.floor((Date.now() - new Date(card.birthDate).getTime()) / 31557600000) : null;

  return (
    <section className="card overflow-hidden" aria-labelledby="health-card-title">
      <div className="flex flex-col gap-4 bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><HeartPulse className="h-6 w-6" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-sm text-brand-100">WeCure health card</p>
            <h2 id="health-card-title" className="truncate text-xl font-semibold">{card.name || "Your health card"}</h2>
            <p className="text-sm text-brand-100">
              {[age !== null && age > 0 ? `${age} years` : null, card.gender, card.contactInfo?.phoneNumber].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/15 px-3 py-1 text-xs font-semibold sm:self-auto"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Private to you and our pharmacists</span>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <InfoBlock icon={AlertTriangle} title="Allergies" tone={card.allergies ? "alert" : "default"}>
          {card.allergies || "No allergies recorded"}
        </InfoBlock>
        <InfoBlock icon={Pill} title="Current medication">{card.currentMedication || "None recorded"}</InfoBlock>
        <InfoBlock icon={Stethoscope} title="Conditions">
          {conditions.length ? (
            <span className="flex flex-wrap gap-1.5">{conditions.map((condition) => <span key={condition} className="rounded-full bg-plum-50 px-2.5 py-0.5 text-xs font-semibold text-plum-700">{condition}</span>)}</span>
          ) : "None recorded"}
        </InfoBlock>
        <InfoBlock icon={UserRound} title="Emergency contact">
          {card.contactInfo?.emergencyContactName || card.contactInfo?.emergencyContact
            ? [card.contactInfo?.emergencyContactName, card.contactInfo?.emergencyContact].filter(Boolean).join(" · ")
            : "Not added"}
        </InfoBlock>
      </div>

      {card.pastMedicalHistory || card.familyMedicalHistory || card.notes ? (
        <details className="group border-t border-sand-200 px-5 py-4 sm:px-6">
          <summary className="cursor-pointer list-none text-sm font-semibold text-brand-700 marker:hidden">
            <span className="group-open:hidden">Show medical history</span><span className="hidden group-open:inline">Hide medical history</span>
          </summary>
          <dl className="mt-3 space-y-3 text-sm">
            {card.pastMedicalHistory ? <div><dt className="font-medium text-ink-950">Past medical history</dt><dd className="mt-0.5 whitespace-pre-line text-ink-700">{card.pastMedicalHistory}</dd></div> : null}
            {card.familyMedicalHistory ? <div><dt className="font-medium text-ink-950">Family history</dt><dd className="mt-0.5 whitespace-pre-line text-ink-700">{card.familyMedicalHistory}</dd></div> : null}
            {card.notes ? <div><dt className="font-medium text-ink-950">Notes</dt><dd className="mt-0.5 whitespace-pre-line text-ink-700">{card.notes}</dd></div> : null}
          </dl>
        </details>
      ) : null}

      <div className="flex flex-col gap-2 border-t border-sand-200 bg-sand-50/70 px-5 py-3 text-sm text-ink-700 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>Something changed, like a new allergy or medicine?</span>
        <a href={updateLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask a pharmacist to update it</a>
      </div>
    </section>
  );
}

function InfoBlock({ icon: Icon, title, tone = "default", children }: { icon: typeof Pill; title: string; tone?: "default" | "alert"; children: ReactNode }) {
  return (
    <div className={cn("rounded-xl p-4", tone === "alert" ? "bg-red-50 ring-1 ring-inset ring-red-100" : "bg-sand-50")}>
      <p className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]", tone === "alert" ? "text-red-700" : "text-ink-700")}>
        <Icon className="h-4 w-4" aria-hidden="true" /> {title}
      </p>
      <div className={cn("mt-1.5 whitespace-pre-line text-sm", tone === "alert" ? "font-medium text-red-900" : "text-ink-950")}>{children}</div>
    </div>
  );
}

/* ---------- Readings ---------- */

type ReadingTab = "sugar" | "bp";

function todayParts() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return { date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, time: `${pad(now.getHours())}:${pad(now.getMinutes())}` };
}

function readingBand(colorCode?: string) {
  switch ((colorCode || "").toUpperCase()) {
    case "#00FF00": return { label: "In range", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" };
    case "#FFA500":
    case "#FFA07A": return { label: "A little high", className: "bg-amber-50 text-amber-900 ring-amber-200" };
    case "#FF8C00": return { label: "High", className: "bg-orange-50 text-orange-800 ring-orange-200" };
    case "#FF0000":
    case "#FF4500": return { label: "See a pharmacist", className: "bg-red-50 text-red-700 ring-red-200" };
    default: return null;
  }
}

function readingDate(date?: string, time?: string, recordedAt?: string) {
  const value = date ? new Date(`${date.slice(0, 10)}T${time || "00:00"}`) : recordedAt ? new Date(recordedAt) : null;
  if (!value || Number.isNaN(value.getTime())) return "";
  return value.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function Readings({ card, onLogged }: { card: MedicalCard; onLogged: () => void }) {
  const [tab, setTab] = useState<ReadingTab>(card.hasHypertension && !card.hasDiabetes ? "bp" : "sugar");
  const [sugar, setSugar] = useState({ glucoseLevel: "", timeOfDay: "Before breakfast", notes: "", ...todayParts() });
  const [bp, setBp] = useState({ systolic: "", diastolic: "", pulse: "", ...todayParts() });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // The backend sends the latest reading first.
  const sugarLogs = (card.sugarLevelLogs || []).slice(0, 6);
  const bpLogs = (card.bloodPressureLogs || []).slice(0, 6);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = getAuthToken();
    if (!token) return;
    setSaving(true);
    setMessage(null);
    try {
      if (tab === "sugar") {
        await logSugarLevel(token, { glucoseLevel: Number(sugar.glucoseLevel), timeOfDay: sugar.timeOfDay, date: sugar.date, time: sugar.time, notes: sugar.notes });
        setSugar({ glucoseLevel: "", timeOfDay: sugar.timeOfDay, notes: "", ...todayParts() });
      } else {
        await logBloodPressure(token, { systolic: Number(bp.systolic), diastolic: Number(bp.diastolic), pulse: Number(bp.pulse || 0), date: bp.date, time: bp.time });
        setBp({ systolic: "", diastolic: "", pulse: "", ...todayParts() });
      }
      setMessage({ tone: "success", text: "Reading saved." });
      onLogged();
    } catch (error) {
      setMessage({ tone: "error", text: customerError(error, "We couldn't save that reading. Please check the numbers and try again.") });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-labelledby="readings-title">
      <div className="flex flex-col gap-3 p-5 pb-0 sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:pb-0">
        <div>
          <h2 id="readings-title" className="flex items-center gap-2 font-semibold text-ink-950"><Activity className="h-4 w-4 text-brand-600" aria-hidden="true" /> Your readings</h2>
          <p className="mt-0.5 text-sm text-ink-700">Log readings at home so our pharmacists can spot changes early.</p>
        </div>
        <div role="tablist" aria-label="Reading type" className="inline-flex self-start rounded-full bg-sand-100 p-1">
          {([["sugar", "Blood sugar"], ["bp", "Blood pressure"]] as const).map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => { setTab(value); setMessage(null); }} className={cn("h-8 rounded-full px-3.5 text-sm font-medium transition", tab === value ? "bg-white text-ink-950 shadow-sm" : "text-ink-700 hover:text-ink-950")}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2">
        <form onSubmit={(event) => void submit(event)} className="space-y-4" aria-label={tab === "sugar" ? "Log blood sugar" : "Log blood pressure"}>
          {tab === "sugar" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="glucose" className="field-label">Glucose (mmol/L)</label>
                <Input id="glucose" type="number" inputMode="decimal" step="0.1" min="0.5" max="40" value={sugar.glucoseLevel} onChange={(e) => setSugar({ ...sugar, glucoseLevel: e.target.value })} placeholder="e.g. 5.6" required />
              </div>
              <div>
                <label htmlFor="time-of-day" className="field-label">When</label>
                <select id="time-of-day" value={sugar.timeOfDay} onChange={(e) => setSugar({ ...sugar, timeOfDay: e.target.value })} className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm">
                  {["Before breakfast", "After breakfast", "Before lunch", "After lunch", "Before dinner", "After dinner", "Bedtime", "Other"].map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="systolic" className="field-label">Top <span className="font-normal text-ink-700">(SYS)</span></label>
                <Input id="systolic" type="number" inputMode="numeric" min="50" max="260" value={bp.systolic} onChange={(e) => setBp({ ...bp, systolic: e.target.value })} placeholder="120" required />
              </div>
              <div>
                <label htmlFor="diastolic" className="field-label">Bottom <span className="font-normal text-ink-700">(DIA)</span></label>
                <Input id="diastolic" type="number" inputMode="numeric" min="30" max="160" value={bp.diastolic} onChange={(e) => setBp({ ...bp, diastolic: e.target.value })} placeholder="80" required />
              </div>
              <div>
                <label htmlFor="pulse" className="field-label">Pulse</label>
                <Input id="pulse" type="number" inputMode="numeric" min="30" max="220" value={bp.pulse} onChange={(e) => setBp({ ...bp, pulse: e.target.value })} placeholder="72" />
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reading-date" className="field-label">Date</label>
              <Input id="reading-date" type="date" value={tab === "sugar" ? sugar.date : bp.date} onChange={(e) => (tab === "sugar" ? setSugar({ ...sugar, date: e.target.value }) : setBp({ ...bp, date: e.target.value }))} required />
            </div>
            <div>
              <label htmlFor="reading-time" className="field-label">Time</label>
              <Input id="reading-time" type="time" value={tab === "sugar" ? sugar.time : bp.time} onChange={(e) => (tab === "sugar" ? setSugar({ ...sugar, time: e.target.value }) : setBp({ ...bp, time: e.target.value }))} required />
            </div>
          </div>
          {tab === "sugar" ? (
            <div>
              <label htmlFor="sugar-notes" className="field-label">Notes <span className="font-normal text-ink-700">(optional)</span></label>
              <Input id="sugar-notes" value={sugar.notes} onChange={(e) => setSugar({ ...sugar, notes: e.target.value })} placeholder="e.g. Felt dizzy, missed a dose" />
            </div>
          ) : null}
          {message ? <AuthMessage tone={message.tone}>{message.text}</AuthMessage> : null}
          <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">{saving ? "Saving…" : "Save reading"}</button>
        </form>

        <div>
          <h3 className="text-sm font-semibold text-ink-950">Recent readings</h3>
          {(tab === "sugar" ? sugarLogs : bpLogs).length === 0 ? (
            <p className="mt-3 rounded-xl bg-sand-50 p-4 text-sm text-ink-700">No readings yet. Your first one will appear here.</p>
          ) : (
            <ul className="mt-2 divide-y divide-sand-200">
              {tab === "sugar"
                ? sugarLogs.map((log) => {
                    const band = readingBand(log.colorCode);
                    return (
                      <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0 text-sm">
                          <span className="block font-semibold text-ink-950">{log.glucoseLevel} mmol/L</span>
                          <span className="block truncate text-xs text-ink-700">{[log.timeOfDay, readingDate(log.date, log.time, log.recordedAt)].filter(Boolean).join(" · ")}</span>
                        </span>
                        {band ? <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", band.className)}>{band.label}</span> : null}
                      </li>
                    );
                  })
                : bpLogs.map((log) => {
                    const band = readingBand(log.colorCode);
                    return (
                      <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0 text-sm">
                          <span className="block font-semibold text-ink-950">{log.systolic}/{log.diastolic} mmHg{log.pulse ? <span className="font-normal text-ink-700"> · pulse {log.pulse}</span> : null}</span>
                          <span className="block truncate text-xs text-ink-700">{readingDate(log.date, log.time, log.recordedAt)}</span>
                        </span>
                        {band ? <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", band.className)}>{band.label}</span> : null}
                      </li>
                    );
                  })}
            </ul>
          )}
          <p className="mt-3 text-xs text-ink-700">Readings are a guide, not a diagnosis. If you feel unwell, call us on {site.phoneDisplay} or seek medical care.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Setup (no card yet) ---------- */

const steps = ["About you", "Health details", "Review & consent"];

function HealthCardSetup({ onCreated }: { onCreated: (card: MedicalCard) => void }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const user = getAuthUser();
    setForm((current) => ({ ...current, name: current.name || user?.name || "", email: current.email || user?.email || "" }));
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (step < steps.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    void save();
  }

  async function save() {
    const token = getAuthToken();
    if (!token) return;
    if (!form.privacyConsent) {
      setError("Please confirm you understand how we keep your health card private.");
      return;
    }
    setSaving(true);
    try {
      const saved = await createMedicalCard(token, { ...form, birthDate: new Date(form.birthDate).toISOString() });
      onCreated(saved);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (saveError) {
      setError(customerError(saveError, "We couldn't save your health card. Please check your details and try again."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start">
      <form onSubmit={next} className="card overflow-hidden" aria-labelledby="setup-title">
        <div className="border-b border-sand-200 p-5 sm:p-6">
          <p className="text-sm text-ink-700">Step {step + 1} of {steps.length}</p>
          <h2 id="setup-title" className="mt-0.5 text-xl font-semibold text-ink-950">{steps[step]}</h2>
          <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Progress">
            {steps.map((label, index) => (
              <li key={label} className="min-w-0">
                <span className={cn("block h-1.5 rounded-full", index <= step ? "bg-brand-600" : "bg-sand-200")} />
                <span className={cn("mt-1.5 hidden truncate text-xs sm:block", index === step ? "font-semibold text-ink-950" : "text-ink-700")}>{label}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {step === 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="hc-name" label="Full name"><Input id="hc-name" value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" required /></Field>
                <Field id="hc-phone" label="Mobile number"><Input id="hc-phone" value={form.phoneNumber} onChange={(e) => update("phoneNumber", e.target.value)} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" required /></Field>
                <Field id="hc-dob" label="Date of birth"><Input id="hc-dob" type="date" value={form.birthDate} onChange={(e) => update("birthDate", e.target.value)} max={todayParts().date} required /></Field>
                <Field id="hc-gender" label="Sex" optional>
                  <select id="hc-gender" value={form.gender} onChange={(e) => update("gender", e.target.value)} className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm">
                    <option value="">Prefer not to say</option>
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </Field>
              </div>
              <fieldset className="rounded-xl bg-sand-50 p-4">
                <legend className="sr-only">Emergency contact</legend>
                <p className="text-sm font-semibold text-ink-950">Emergency contact <span className="font-normal text-ink-700">(optional)</span></p>
                <p className="text-xs text-ink-700">Someone we can call if we can&apos;t reach you about something urgent.</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <Field id="hc-ec-name" label="Their name"><Input id="hc-ec-name" value={form.emergencyContactName} onChange={(e) => update("emergencyContactName", e.target.value)} /></Field>
                  <Field id="hc-ec-phone" label="Their number"><Input id="hc-ec-phone" value={form.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value)} inputMode="tel" /></Field>
                </div>
              </fieldset>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <fieldset>
                <legend className="field-label">Do you have any of these conditions?</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {([["hasDiabetes", "Diabetes"], ["hasHypertension", "High blood pressure"]] as const).map(([key, label]) => (
                    <label key={key} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition", form[key] ? "border-brand-600 bg-brand-50 text-brand-800" : "border-sand-300 bg-white text-ink-950 hover:border-brand-300")}>
                      <input type="checkbox" checked={form[key]} onChange={(e) => update(key, e.target.checked)} className="h-4 w-4 accent-brand-600" />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field id="hc-allergies" label="Allergies" optional hint="Medicines, foods or anything else. This is the most important detail for your safety.">
                <Textarea id="hc-allergies" value={form.allergies} onChange={(e) => update("allergies", e.target.value)} placeholder="e.g. Penicillin, peanuts" />
              </Field>
              <Field id="hc-meds" label="Medicines you take now" optional>
                <Textarea id="hc-meds" value={form.currentMedication} onChange={(e) => update("currentMedication", e.target.value)} placeholder="e.g. Metformin 500mg twice a day" />
              </Field>
              <details className="rounded-xl border border-sand-200 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-brand-700">Add medical history and notes (optional)</summary>
                <div className="mt-4 space-y-4">
                  <Field id="hc-past" label="Past illnesses, operations or hospital stays"><Textarea id="hc-past" value={form.pastMedicalHistory} onChange={(e) => update("pastMedicalHistory", e.target.value)} /></Field>
                  <Field id="hc-family" label="Family health history"><Textarea id="hc-family" value={form.familyMedicalHistory} onChange={(e) => update("familyMedicalHistory", e.target.value)} /></Field>
                  <Field id="hc-notes" label="Anything else our pharmacists should know"><Textarea id="hc-notes" value={form.notes} onChange={(e) => update("notes", e.target.value)} /></Field>
                </div>
              </details>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <dl className="grid gap-3 rounded-xl bg-sand-50 p-4 text-sm sm:grid-cols-2">
                <ReviewRow label="Name" value={form.name} />
                <ReviewRow label="Mobile" value={form.phoneNumber} />
                <ReviewRow label="Date of birth" value={form.birthDate ? new Date(form.birthDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""} />
                <ReviewRow label="Conditions" value={[form.hasDiabetes && "Diabetes", form.hasHypertension && "High blood pressure"].filter(Boolean).join(", ") || "None"} />
                <ReviewRow label="Allergies" value={form.allergies || "None"} />
                <ReviewRow label="Medicines" value={form.currentMedication || "None"} />
              </dl>
              <fieldset className="space-y-2">
                <legend className="field-label">Your consent</legend>
                <Consent checked={form.privacyConsent} onChange={(value) => update("privacyConsent", value)} required>I understand my health card is private and only seen by me and WeCure pharmacists.</Consent>
                <Consent checked={form.disclosureConsent} onChange={(value) => update("disclosureConsent", value)}>Pharmacists may use these details when checking my orders and prescriptions.</Consent>
                <Consent checked={form.treatmentConsent} onChange={(value) => update("treatmentConsent", value)}>WeCure may contact me with advice about my medicines and readings.</Consent>
              </fieldset>
            </>
          ) : null}

          {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-sand-200 bg-sand-50/70 px-5 py-4 sm:px-6">
          {step > 0 ? (
            <button type="button" onClick={() => { setStep(step - 1); setError(null); }} className="btn-ghost"><ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
          ) : <span />}
          <button type="submit" disabled={saving} className="btn-primary">
            {step < steps.length - 1 ? "Continue" : saving ? "Saving…" : <><Check className="h-4 w-4" aria-hidden="true" /> Create health card</>}
          </button>
        </div>
      </form>

      <aside className="card p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
        <h2 className="mt-3 font-semibold text-ink-950">Why set up a health card?</h2>
        <ul className="mt-3 space-y-2.5 text-sm text-ink-700">
          {["Pharmacists check every order against your allergies and medicines.", "Prescriptions are approved faster.", "Track blood sugar and blood pressure at home.", "Only you and WeCure pharmacists can see it."].map((point) => (
            <li key={point} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{point}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-700">Takes about 2 minutes. Your health card supports pharmacy care and isn&apos;t a substitute for emergency medical advice.</p>
      </aside>
    </div>
  );
}

function Field({ id, label, optional, hint, children }: { id: string; label: string; optional?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}{optional ? <span className="font-normal text-ink-700"> (optional)</span> : null}</label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-ink-700">{hint}</p> : null}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ink-700">{label}</dt>
      <dd className="truncate font-medium text-ink-950">{value || "–"}</dd>
    </div>
  );
}

function Consent({ checked, onChange, required, children }: { checked: boolean; onChange: (value: boolean) => void; required?: boolean; children: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition", checked ? "border-brand-600 bg-brand-50" : "border-sand-300 bg-white hover:border-brand-300")}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600" />
      <span className="text-ink-950">{children}{required ? <span className="text-ink-700"> (required)</span> : null}</span>
    </label>
  );
}
