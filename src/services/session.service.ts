import axios from "axios";
import { config } from "@/constants/config";
import { secureStorage, STORAGE_KEYS } from "@/services/storage.service";

export interface SessionTokens {
  token: string;
  refreshToken: string;
}

/** Which side of the app an account uses. */
export type Role = "customer" | "rider";

/** Holds the sign-in tokens and renews them. Nothing else reads or writes them. */
class SessionService {
  private renewing: Promise<string | null> | null = null;
  private onEnded: () => void = () => undefined;

  /** Called when the server says the sign-in is over. */
  setEndedHandler(handler: () => void) {
    this.onEnded = handler;
  }

  getToken() {
    return secureStorage.get(STORAGE_KEYS.ACCESS_TOKEN);
  }

  /** Null when nobody is signed in. */
  async getRole(): Promise<Role | null> {
    const role = await secureStorage.get(STORAGE_KEYS.ROLE);
    return (await this.getToken()) && (role === "customer" || role === "rider") ? role : null;
  }

  async start(role: Role, tokens: SessionTokens) {
    await secureStorage.set(STORAGE_KEYS.ROLE, role);
    await this.save(tokens);
  }

  private async save({ token, refreshToken }: SessionTokens) {
    await secureStorage.set(STORAGE_KEYS.ACCESS_TOKEN, token);
    await secureStorage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }

  async clear() {
    await secureStorage.remove(STORAGE_KEYS.ROLE);
    await secureStorage.remove(STORAGE_KEYS.ACCESS_TOKEN);
    await secureStorage.remove(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /** A new access token, or null once the sign-in has ended. Throws when the server can't be reached. */
  renew(): Promise<string | null> {
    this.renewing ??= this.requestRenewal().finally(() => {
      this.renewing = null;
    });
    return this.renewing;
  }

  private async requestRenewal(): Promise<string | null> {
    const refreshToken = await secureStorage.get(STORAGE_KEYS.REFRESH_TOKEN);
    if (refreshToken) {
      try {
        const { data } = await axios.post<{ data: SessionTokens }>(
          `${config.apiBaseUrl}/auth/refresh`,
          { refreshToken },
          { timeout: 30_000 },
        );
        await this.save(data.data);
        return data.data.token;
      } catch (error) {
        const refused = axios.isAxiosError(error) && error.response?.status === 401;
        if (!refused) throw error;
      }
    }
    await this.clear();
    this.onEnded();
    return null;
  }
}

export const sessionService = new SessionService();
