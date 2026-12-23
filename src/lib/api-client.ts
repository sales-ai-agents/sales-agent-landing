import { getAuthToken, clearAuthToken } from "@/lib/auth-token";
import { isLocale, toAppLocale, type AppLocale } from "@/lib/i18n/config";

export type AuthFlowCode =
  | "bad_credentials"
  | "invalid_email"
  | "weak_password"
  | "email_taken"
  | "too_many_requests"
  | "wrong_password"
  | "bad_current_password"
  | "no_password_login"
  | "invalid_code"
  | "bad_code"
  | "code_expired"
  | "no_code"
  | "code_required";

export const AUTH_FLOW_CODES: ReadonlySet<string> = new Set<AuthFlowCode>([
  "bad_credentials",
  "invalid_email",
  "weak_password",
  "email_taken",
  "too_many_requests",
  "wrong_password",
  "bad_current_password",
  "no_password_login",
  "invalid_code",
  "bad_code",
  "code_expired",
  "no_code",
  "code_required",
]);

const NETWORK_ERROR_CODE = "network_error";
const SESSION_EXPIRED_CODE = "session_expired";
const UNKNOWN_ERROR_CODE = "unknown";
const TOO_MANY_REQUESTS_STATUS = 429;
const UNAUTHORIZED_STATUS = 401;

interface ApiErrorDetails {
  readonly status: number;
  readonly code: string;
  readonly serverMessage?: string;
  readonly retryAfter?: number;
  readonly attemptsLeft?: number;
  readonly hint?: string;
  readonly fields?: string[];
  readonly field?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfter?: number;
  readonly attemptsLeft?: number;
  readonly hint?: string;
  readonly fields?: string[];
  readonly field?: string;

  constructor(details: ApiErrorDetails) {
    super(details.serverMessage ?? details.code);
    this.name = "ApiError";
    this.status = details.status;
    this.code = details.code;
    this.retryAfter = details.retryAfter;
    this.attemptsLeft = details.attemptsLeft;
    this.hint = details.hint;
    this.fields = details.fields;
    this.field = details.field;
  }
}

interface ApiErrorBody {
  error?: string;
  message?: string;
  retry_after?: number;
  attempts_left?: number;
  hint?: string;
  fields?: string[];
  field?: string;
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  body?: unknown;
  headers?: Record<string, string>;
  rawBody?: BodyInit;
}

const readContentLanguage = (): AppLocale | undefined => {
  if (typeof document === "undefined") return undefined;
  const language = document.documentElement.lang;
  return isLocale(language) ? toAppLocale(language) : undefined;
};

const buildHeaders = (options?: RequestOptions): Record<string, string> => {
  const headers: Record<string, string> = { ...options?.headers };

  if (!options?.rawBody) headers["Content-Type"] = "application/json";

  const language = readContentLanguage();
  if (language) headers["Accept-Language"] = language;

  const token = getAuthToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  return headers;
};

const resolveRetryAfter = (response: Response, body: ApiErrorBody): number | undefined =>
  body.retry_after ?? (Number(response.headers.get("Retry-After")) || undefined);

const toApiError = (response: Response, body: ApiErrorBody): ApiError => {
  const code = body.error ?? UNKNOWN_ERROR_CODE;

  if (response.status === UNAUTHORIZED_STATUS && !AUTH_FLOW_CODES.has(code)) {
    clearAuthToken();
    return new ApiError({ status: UNAUTHORIZED_STATUS, code: SESSION_EXPIRED_CODE });
  }

  return new ApiError({
    status: response.status,
    code,
    serverMessage: body.message,
    retryAfter:
      response.status === TOO_MANY_REQUESTS_STATUS ? resolveRetryAfter(response, body) : undefined,
    attemptsLeft: body.attempts_left,
    hint: body.hint,
    fields: body.fields,
    field: body.field,
  });
};

async function request<T>(url: string, method: HttpMethod, options?: RequestOptions): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      credentials: "include",
      headers: buildHeaders(options),
      body: options?.rawBody ?? (options?.body ? JSON.stringify(options.body) : undefined),
    });
  } catch {
    throw new ApiError({ status: 0, code: NETWORK_ERROR_CODE });
  }

  if (!response.ok) {
    const body: ApiErrorBody = await response.json().catch(() => ({}));
    throw toApiError(response, body ?? {});
  }

  return response.json();
}

export function apiGet<T>(url: string): Promise<T> {
  return request<T>(url, "GET");
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request<T>(url, "POST", { body });
}

export function apiPostFormData<T>(url: string, formData: FormData): Promise<T> {
  return request<T>(url, "POST", { rawBody: formData });
}

export function apiPut<T>(url: string, body: unknown): Promise<T> {
  return request<T>(url, "PUT", { body });
}

export function apiPatch<T>(url: string, body: unknown): Promise<T> {
  return request<T>(url, "PATCH", { body });
}

export function apiDelete<T>(url: string, body?: unknown): Promise<T> {
  return request<T>(url, "DELETE", body === undefined ? undefined : { body });
}
