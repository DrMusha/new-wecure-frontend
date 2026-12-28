import { getApiBaseUrl } from "@/lib/config";
import { clearAuthSession, getAuthToken, getRefreshToken, saveAuthSession, type AuthUser } from "@/lib/session";

type ApiEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  error?: { code?: string; message?: string } | string;
};

async function request<T>(
  path: string,
  init?: RequestInit & { token?: string | null },
): Promise<T> {
  const { token, headers, ...rest } = init ?? {};
  // The browser sets the content type of a file upload itself.
  const hasJsonBody = typeof rest.body === "string";
  const send = (accessToken?: string | null) => fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    headers: {
      ...(hasJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(headers ?? {}),
    },
    cache: "no-store",
  });
  let response = await send(token);
  if (response.status === 401 && token) {
    const renewed = await renewAccessToken(token);
    if (renewed) response = await send(renewed);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = null;
    }
  }

  const envelope = normalizeEnvelope<T>(payload);

  if (!response.ok) {
    const message =
      envelope.message ||
      (typeof envelope.error === "string"
        ? envelope.error
        : envelope.error?.message) ||
      `Request failed with ${response.status}`;
    throw new Error(message);
  }

  if (envelope.data !== undefined && envelope.data !== null) {
    return envelope.data as T;
  }
  if (envelope.message) {
    return { message: envelope.message } as T;
  }

  return payload as T;
}

let renewal: Promise<string | null> | null = null;

/**
 * Access tokens last a day. This gets a new one with the 30-day refresh token, so customers
 * stay signed in. Returns null when they have to sign in again.
 */
function renewAccessToken(expired: string): Promise<string | null> {
  const current = getAuthToken();
  if (current && current !== expired) return Promise.resolve(current);
  // Several requests can fail together; they share one renewal.
  renewal ??= requestNewTokens().finally(() => { renewal = null; });
  return renewal;
}

async function requestNewTokens(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearAuthSession();
    return null;
  }
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: refreshToken }),
    cache: "no-store",
  }).catch(() => null);
  if (!response) return null;
  if (!response.ok) {
    // Only a refused token ends the session. A busy server is worth another try later.
    if (response.status === 401 || response.status === 404) clearAuthSession();
    return null;
  }
  const payload = normalizeEnvelope<RawAuthResult>(await response.json().catch(() => null));
  const result = payload.data ? normalizeAuthResult(payload.data) : null;
  if (!result?.accessToken) return null;
  saveAuthSession({ accessToken: result.accessToken, refreshToken: result.refreshToken || undefined });
  return result.accessToken;
}

type NormalizedEnvelope<T> = {
  data?: T;
  message?: string;
  error?: { code?: string; message?: string } | string;
};

function normalizeEnvelope<T>(payload: unknown): NormalizedEnvelope<T> {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const record = payload as Record<string, unknown>;
  const data = readField(record, "data", "Data");
  const message = stringValue(readField(record, "message", "Message"));
  const error = readField(record, "error", "Error");

  return {
    data: data as T | undefined,
    message: message || undefined,
    error: error as { code?: string; message?: string } | string | undefined,
  };
}

function readField(record: Record<string, unknown>, ...names: string[]) {
  for (const name of names) {
    if (name in record) {
      return record[name];
    }
  }
  const lowerNames = names.map((name) => name.toLowerCase());
  for (const key of Object.keys(record)) {
    if (lowerNames.includes(key.toLowerCase())) {
      return record[key];
    }
  }
  return undefined;
}

export type Category = {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthResult = {
  user: AuthUser & {
    emailVerified?: string | null;
  };
  accessToken: string;
  refreshToken: string;
};

type RawAuthUser = Partial<Record<string, unknown>>;
type RawAuthResult = Partial<Record<string, unknown>> & {
  user?: RawAuthUser;
  User?: RawAuthUser;
  accessToken?: unknown;
  AccessToken?: unknown;
  refreshToken?: unknown;
  RefreshToken?: unknown;
  data?: unknown;
  Data?: unknown;
};

export type DeliveryDetails = {
  id?: string;
  userId?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  phoneNumber?: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type PaymentSummary = {
  id?: string;
  referenceId?: string;
  provider?: string;
  status?: string;
};

export type Payment = {
  id: string;
  orderId?: string;
  referenceId?: string;
  provider?: string;
  channel?: "card" | "mobile_money" | string;
  status?: string;
  amount?: number;
  currency?: string;
  accountNumber?: string;
  narration?: string;
  backUrl?: string;
  referenceData?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerCity?: string;
  customerCountry?: string;
  customerAddress?: string;
  customerZip?: string;
  providerTransactionId?: string;
  providerStatus?: string;
  failureMessage?: string;
  nextAction?: {
    type: "redirect" | string;
    url: string;
  };
  createdAt?: string;
  updatedAt?: string;
};

export type Order = {
  id: string;
  orderNumber?: string;
  userId?: string;
  status?: string;
  amount?: number;
  merchandiseSubtotal?: number;
  /** Rewards credit used on this order. */
  loyaltyCredit?: number;
  /** Percentage discount on orders placed before credit could be spent. */
  loyaltyDiscount?: number;
  loyaltyDiscountRate?: number;
  deliveryFee?: number;
  serviceFee?: number;
  deliveryNight?: boolean;
  deliveryAddress?: string;
  deliveryCity?: string;
  deliveryDistrict?: string;
  deliveryProvince?: string;
  deliveryPhone?: string;
  deliveryQuoteId?: string;
  deliveryMethod?: "delivery" | "pickup" | string;
  deliveryClassification?: "lusaka" | "outside_lusaka" | "pickup" | string;
  paymentEligible?: boolean;
  requiresReview?: boolean;
  productIds?: string[];
  items?: OrderItem[];
  prescription?: string;
  payment?: PaymentSummary | null;
  createdAt?: string;
  updatedAt?: string;
};

export type DeliveryArea = "lusaka" | "outside";

export type DeliveryQuote = {
  id: string;
  method: "delivery" | "pickup";
  branchId?: string;
  classification: "lusaka" | "outside_lusaka" | "pickup";
  merchandiseSubtotal: number;
  deliveryFee: number;
  /** Fixed charge on every order (kwacha). Older backends omit it. */
  serviceFee?: number;
  /** True when a Lusaka delivery was priced at the night rate. */
  night?: boolean;
  area?: DeliveryArea;
  district?: string;
  province?: string;
  totalAmount: number;
  currency: string;
  paymentEligible: boolean;
  manualQuoteRequired: boolean;
  message?: string;
  expiresAt: string;
};

export type MedicalCard = {
  id?: string;
  userId?: string;
  currentMedication?: string;
  hasDiabetes?: boolean;
  hasHypertension?: boolean;
  notes?: string;
  birthDate?: string;
  gender?: string;
  occupation?: string;
  allergies?: string;
  familyMedicalHistory?: string;
  pastMedicalHistory?: string;
  disclosureConsent?: boolean;
  privacyConsent?: boolean;
  treatmentConsent?: boolean;
  name?: string;
  email?: string;
  contactInfo?: {
    phoneNumber?: string;
    emergencyContact?: string;
    emergencyContactName?: string;
    address?: string;
  };
  sugarLevelLogs?: Array<{
    id: string;
    glucoseLevel: number;
    timeOfDay?: string;
    date?: string;
    time?: string;
    notes?: string;
    colorCode?: string;
    recordedAt?: string;
  }>;
  bloodPressureLogs?: Array<{
    id: string;
    systolic: number;
    diastolic: number;
    pulse?: number;
    date?: string;
    time?: string;
    colorCode?: string;
    recordedAt?: string;
  }>;
};

export type Product = {
  id: string;
  name: string;
  /** Live selling price. This remains the value sent to checkout. */
  price: number;
  /** Optional pre-promotion price. It is only displayed when above price. */
  originalPrice?: number;
  promotionLabel?: string;
  images?: string[];
  description?: string;
  packSize?: string;
  isFeatured?: boolean;
  isPrescription?: boolean;
  categoryId?: string;
  status?: "draft" | "published" | "archived" | string;
  createdAt?: string;
  updatedAt?: string;
};

export type LoyaltyEntry = {
  id: string;
  type?: "earned" | "spent" | "refunded" | "adjustment" | string;
  orderId?: string;
  orderNumber: string;
  orderTotal: number;
  rate: number;
  /** Negative when credit was used or taken off. */
  credit: number;
  reason?: string;
  createdAt: string;
};
export type LoyaltySummary = {
  availableCredit: number;
  /** What can be used at checkout now. */
  spendableCredit?: number;
  entries: LoyaltyEntry[];
};
export type PopularLink = { kind: "product" | "category"; id: string; label: string };
export type DeliveryInfo = { freeDeliveryAt: number; serviceFee: number };
export type Review = { id: string; orderId: string; productId: string; rating: number; comment: string; verifiedPurchase: boolean; createdAt: string };

export type ProductSuggestion = {
  id: string;
  name: string;
  images?: string[];
  isFeatured?: boolean;
};
export type ProductPage = {
  items: Product[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export function listCategories() {
  return request<unknown[]>("/api/v1/categories").then(normalizeCategories);
}

/** The "Popular" shortcuts staff chose. `configured` is false until they save them once. */
export function getPopularLinks() {
  return request<{ configured: boolean; items: PopularLink[] }>("/api/v1/popular");
}

/** Delivery prices anyone can see before they sign in. */
export function getDeliveryInfo() {
  return request<DeliveryInfo>("/api/v1/delivery-info");
}

export function uploadPrescription(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<{ id: string }>("/api/v1/prescriptions", { method: "POST", token, body: form });
}

export function listProducts(params?: Record<string, string | number | boolean | undefined>) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  return request<unknown[]>(`/api/v1/products${query ? `?${query}` : ""}`).then(normalizeProducts);
}

export function listProductsPage(params?: Record<string, string | number | boolean | undefined>) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const query = searchParams.toString();
  return request<unknown>(`/api/v1/products${query ? `?${query}` : ""}`).then(normalizeProductPage);
}

export function getProductSuggestions(query: string, limit = 6) {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  return request<ProductSuggestion[]>(`/api/v1/products/suggestions?${params}`).then((items) =>
    arrayValue(items).map((item) => {
      const record = rawRecord(item);
      return {
        id: stringValue(readField(record, "id", "ID")),
        name: stringValue(readField(record, "name", "Name")),
        images: arrayValue(readField(record, "images", "Images")).map(stringValue).filter(Boolean),
        isFeatured: booleanValue(readField(record, "isFeatured", "IsFeatured")),
      };
    }).filter((item) => item.id && item.name),
  );
}

export function getCategory(id: string) {
  return request<unknown>(`/api/v1/categories/${id}`).then(normalizeCategory);
}

export function getProduct(id: string) {
  return request<unknown>(`/api/v1/products/${id}`).then(normalizeProduct);
}

export function login(email: string, password: string) {
  return request<RawAuthResult>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  }).then(normalizeAuthResult);
}

/** `credential` is the ID token from Google's sign-in button. */
export function loginWithGoogle(credential: string) {
  return request<RawAuthResult>("/api/v1/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  }).then(normalizeAuthResult);
}

export function register(payload: { name: string; email: string; password: string }) {
  return request<RawAuthResult>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(normalizeAuthResult);
}

export function requestPasswordReset(email: string) {
  return request<{ message: string }>("/api/v1/auth/reset", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyPasswordResetOtp(email: string, otp: string) {
  return request<{ token: string }>("/api/v1/auth/reset/verify", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export function submitNewPassword(token: string, password: string) {
  return request<{ message: string }>("/api/v1/auth/new-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export function submitVerification(token: string) {
  return request<{ message: string }>("/api/v1/auth/new-verification", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function getDeliveryDetails(token: string) {
  return request<DeliveryDetails>("/api/v1/delivery-details", { token });
}

export function saveDeliveryDetails(
  token: string,
  payload: Omit<DeliveryDetails, "id" | "userId">,
) {
  return request<DeliveryDetails>("/api/v1/delivery-details", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function createOrder(
  token: string,
  payload: {
    items: Array<{ productId: string; quantity: number }>;
    prescription?: string;
    prescriptionId?: string;
    deliveryQuoteId?: string;
    /** Pay for the products with rewards credit first. */
    useCredit?: boolean;
  },
) {
  return request<Order>("/api/v1/orders", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function requestDeliveryQuote(
  token: string,
  payload: {
    method: "delivery" | "pickup";
    branchId?: string;
    area?: DeliveryArea;
    address?: string;
    city?: string;
    district?: string;
    province?: string;
    phoneNumber?: string;
    latitude?: number;
    longitude?: number;
    merchandiseSubtotal: number;
    currency?: string;
  },
) {
  return request<DeliveryQuote>("/api/v1/delivery-quotes", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function getOrders(token: string) {
  return request<Order[]>("/api/v1/orders", { token });
}

export function getLoyaltySummary(token: string) {
  return request<LoyaltySummary>("/api/v1/loyalty", { token });
}

export function listReviews(productId?: string, limit = 6) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (productId) query.set("productId", productId);
  return request<Review[]>(`/api/v1/reviews?${query}`).then((items) => arrayValue(items).map((item) => {
    const record = rawRecord(item);
    return { id: stringValue(readField(record, "id", "ID")), orderId: stringValue(readField(record, "orderId", "OrderID")), productId: stringValue(readField(record, "productId", "ProductID")), rating: numberValue(readField(record, "rating", "Rating")), comment: stringValue(readField(record, "comment", "Comment")), verifiedPurchase: booleanValue(readField(record, "verifiedPurchase", "Verified")), createdAt: stringValue(readField(record, "createdAt", "CreatedAt")) };
  }));
}

export function createReview(token: string, payload: { orderId: string; productId: string; rating: number; comment: string }) {
  return request<Review>("/api/v1/reviews", { method: "POST", token, body: JSON.stringify(payload) });
}

export function getOrder(token: string, orderId: string) {
  return request<Order>(`/api/v1/orders/${orderId}`, { token });
}

export function createPayment(
  token: string,
  payload: {
    orderId: string;
    channel: "card" | "mobile_money" | string;
    currency?: string;
    email?: string;
    narration?: string;
    referenceData?: string;
    customer: {
      firstName: string;
      lastName: string;
      phoneNumber: string;
      city: string;
      country: string;
      address: string;
      zip: string;
      email: string;
    };
  },
) {
  return request<Payment>("/api/v1/payments", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function getPaymentsForOrder(token: string, orderId: string) {
  return request<Payment[]>(`/api/v1/payments/order/${orderId}`, { token });
}

export function getPayment(token: string, paymentId: string) {
  return request<Payment>(`/api/v1/payments/${paymentId}`, { token });
}

export function reconcilePayment(
  token: string,
  payload: { paymentId?: string; referenceId?: string; orderId?: string },
) {
  return request<{ queued: boolean }>("/api/v1/admin/payments/reconcile", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function getMedicalCard(token: string) {
  return request<MedicalCard>("/api/v1/medical-cards", { token });
}

export function createMedicalCard(
  token: string,
  payload: Record<string, unknown>,
) {
  return request<MedicalCard>("/api/v1/medical-cards", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function logSugarLevel(
  token: string,
  payload: { glucoseLevel: number; timeOfDay: string; date: string; time: string; notes?: string },
) {
  return request("/api/v1/medical-cards/sugar", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function logBloodPressure(
  token: string,
  payload: { systolic: number; diastolic: number; pulse: number; date: string; time: string },
) {
  return request("/api/v1/medical-cards/blood-pressure", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

function normalizeAuthResult(payload: RawAuthResult): AuthResult {
  const rawUser = (payload.user || payload.User || {}) as RawAuthUser;

  return {
    accessToken: stringValue(payload.accessToken ?? payload.AccessToken),
    refreshToken: stringValue(payload.refreshToken ?? payload.RefreshToken),
    user: {
      id: stringValue(rawUser.id ?? rawUser.ID ?? rawUser.userID ?? rawUser.UserID),
      name: stringValue(rawUser.name ?? rawUser.Name) || undefined,
      email: stringValue(rawUser.email ?? rawUser.Email) || undefined,
      role: stringValue(rawUser.role ?? rawUser.Role) || undefined,
      emailVerified: stringValue(rawUser.emailVerified ?? rawUser.EmailVerified) || null,
    },
  };
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function numberValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function booleanValue(value: unknown) {
  return value === true || value === "true" || value === 1 || value === "1";
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function rawRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function normalizeCategories(payload: unknown): Category[] {
  return arrayValue(payload).map((item) => normalizeCategory(item));
}

function normalizeCategory(payload: unknown): Category {
  const record = rawRecord(payload);
  return {
    id: stringValue(readField(record, "id", "ID", "categoryId", "CategoryID")),
    name: stringValue(readField(record, "name", "Name")) || "Untitled category",
    description: stringValue(readField(record, "description", "Description")) || undefined,
    imageUrl:
      stringValue(
        readField(record, "imageUrl", "ImageUrl", "imageURL", "ImageURL", "image"),
      ) || undefined,
    createdAt: stringValue(readField(record, "createdAt", "CreatedAt")) || undefined,
    updatedAt: stringValue(readField(record, "updatedAt", "UpdatedAt")) || undefined,
  };
}

function normalizeProducts(payload: unknown): Product[] {
  const record = rawRecord(payload);
  const items = readField(record, "items", "Items");
  if (Array.isArray(items)) {
    return items.map((item) => normalizeProduct(item));
  }
  return arrayValue(payload).map((item) => normalizeProduct(item));
}

function normalizeProductPage(payload: unknown): ProductPage {
  const record = rawRecord(payload);
  const items = readField(record, "items", "Items");

  return {
    items: Array.isArray(items) ? items.map((item) => normalizeProduct(item)) : [],
    page: numberValue(readField(record, "page", "Page")) || 1,
    pageSize: numberValue(readField(record, "pageSize", "PageSize")) || 12,
    total: numberValue(readField(record, "total", "Total")),
    totalPages: numberValue(readField(record, "totalPages", "TotalPages")) || 1,
  };
}

function normalizeProduct(payload: unknown): Product {
  const record = rawRecord(payload);
  return {
    id: stringValue(readField(record, "id", "ID", "productId", "ProductID")),
    name: stringValue(readField(record, "name", "Name")) || "Untitled product",
    price: numberValue(readField(record, "price", "Price")),
    originalPrice: numberValue(readField(record, "originalPrice", "OriginalPrice")) || undefined,
    promotionLabel: stringValue(readField(record, "promotionLabel", "PromotionLabel")) || undefined,
    images: arrayValue(readField(record, "images", "Images")).map((image) => stringValue(image)).filter(Boolean),
    description: stringValue(readField(record, "description", "Description")) || undefined,
    packSize: stringValue(readField(record, "packSize", "PackSize")) || undefined,
    isFeatured: booleanValue(readField(record, "isFeatured", "IsFeatured")),
    isPrescription: booleanValue(readField(record, "isPrescription", "IsPrescription")),
    categoryId: stringValue(
      readField(record, "categoryId", "CategoryID", "categoryID", "CategoryId"),
    ) || undefined,
    status: stringValue(readField(record, "status", "Status")) || undefined,
    createdAt: stringValue(readField(record, "createdAt", "CreatedAt")) || undefined,
    updatedAt: stringValue(readField(record, "updatedAt", "UpdatedAt")) || undefined,
  };
}

export function queuePaymentSync(token: string, paymentId: string) {
  return request<{ queued: boolean }>(`/api/v1/payments/${paymentId}/sync`, { token });
}

export function subscribeToPaymentStatus(
  token: string,
  paymentId: string,
  onPayment: (payment: Payment) => void,
  onError: (error: Error) => void,
) {
  const controller = new AbortController();
  let terminal = false;
  let polling = false;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let pollTimer: ReturnType<typeof setInterval> | undefined;
  const stop = () => {
    controller.abort();
    clearTimeout(retryTimer);
    clearInterval(pollTimer);
  };
  const receive = (payment: Payment) => {
    if (controller.signal.aborted || terminal) return;
    terminal = payment.status === "successful" || payment.status === "failed";
    onPayment(payment);
    if (terminal) stop();
  };
  const poll = async () => {
    if (polling || controller.signal.aborted) return;
    polling = true;
    try {
      const payment = await request<Payment>(`/api/v1/payments/${paymentId}`, {
        token,
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
      });
      receive(payment);
    } catch (error) {
      if (!controller.signal.aborted) onError(error instanceof Error ? error : new Error("Could not refresh payment status."));
    } finally { polling = false; }
  };
  const connect = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/v1/payments/${paymentId}/events`, {
        headers: { Accept: "text/event-stream", Authorization: `Bearer ${getAuthToken() || token}` },
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(`Could not connect to payment status updates (${response.status}).`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      try {
        while (!controller.signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || "";
          for (const event of events) {
            const data = event.split(/\r?\n/).find((line) => line.startsWith("data: "));
            if (!data) continue;
            let payment: Payment;
            try { payment = JSON.parse(data.slice(6)) as Payment; } catch { continue; }
            receive(payment);
          }
        }
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
    } catch {
      // The database fallback continues during stream outages.
    } finally {
      if (!controller.signal.aborted) retryTimer = setTimeout(() => { void connect(); }, 3000);
    }
  };
  pollTimer = setInterval(() => { void poll(); }, 15000);
  void poll();
  void connect();
  return stop;
}
