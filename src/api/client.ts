import axios, { AxiosHeaders, isAxiosError, type InternalAxiosRequestConfig } from "axios";
import { toApiError } from "@/api/errors";
import { config } from "@/constants/config";
import { sessionService } from "@/services/session.service";

type RetriableRequest = InternalAxiosRequestConfig & { isRetry?: boolean };

// These answer 401 for a wrong password, not for an old token.
const SIGNED_OUT_PATHS = ["/auth/login", "/auth/register", "/auth/password-reset"];

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(async (request: RetriableRequest) => {
  if (!request.isRetry) {
    const token = await sessionService.getToken();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
  }
  return request;
});

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  const request = isAxiosError(error) ? (error.config as RetriableRequest | undefined) : undefined;
  const isOldToken =
    isAxiosError(error) &&
    error.response?.status === 401 &&
    request &&
    !request.isRetry &&
    !SIGNED_OUT_PATHS.some((path) => request.url?.startsWith(path));
  if (!isOldToken) throw toApiError(error);

  let token: string | null;
  try {
    token = await sessionService.renew();
  } catch (renewError) {
    throw toApiError(renewError);
  }
  if (!token) throw toApiError(error);

  const headers = AxiosHeaders.from(request.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const retry: RetriableRequest = { ...request, headers, isRetry: true };
  return apiClient.request(retry);
});
