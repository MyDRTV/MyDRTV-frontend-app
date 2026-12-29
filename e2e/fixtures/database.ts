import type { APIRequestContext } from "@playwright/test";

import type { PaginatedMovies } from "../../src/features/movies/types/movieTypes";
import { backendUrl } from "../backendUrl";

export type TestAccount = {
  username: string;
  email: string;
  password: string;
  userPk?: string;
  accessToken?: string;
};

type LoginResponse = {
  access_token: string;
  user_pk: string;
};

function isLoginResponse(value: unknown): value is LoginResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "access_token" in value &&
    typeof value.access_token === "string" &&
    "user_pk" in value &&
    typeof value.user_pk === "string"
  );
}

export class DatabaseFixture {
  private readonly accounts: TestAccount[] = [];

  constructor(private readonly request: APIRequestContext) {}

  newAccount(): TestAccount {
    const id = globalThis.crypto.randomUUID();
    return {
      username: `e2e_${id.replaceAll("-", "")}`,
      email: `e2e-${id}@example.test`,
      password: "E2e-Test-Password-123!",
    };
  }

  track(account: TestAccount) {
    this.accounts.push(account);
  }

  async createAccount(): Promise<TestAccount> {
    const account = this.newAccount();
    this.track(account);

    const signup = await this.request.post(`${backendUrl}/auth/signup`, {
      data: {
        username: account.username,
        email: account.email,
        password: account.password,
      },
    });
    if (signup.status() !== 201) {
      throw new Error(`Test account signup failed with HTTP ${signup.status()}`);
    }

    await this.login(account);
    return account;
  }

  async getMovies(account: TestAccount) {
    const response = await this.request.get(`${backendUrl}/movies`, {
      headers: this.authorization(account),
    });
    if (!response.ok()) {
      throw new Error(`Loading seeded movies failed with HTTP ${response.status()}`);
    }

    const result = (await response.json()) as PaginatedMovies;
    if (!Array.isArray(result.data) || result.data.length === 0) {
      throw new Error("The Docker test database has no seeded movies");
    }
    return result.data;
  }

  async cleanup() {
    for (const account of this.accounts.toReversed()) {
      const login = account.accessToken
        ? undefined
        : await this.request.post(`${backendUrl}/auth/login`, {
            data: { email: account.email, password: account.password },
          });

      if (login?.status() === 401) continue;
      if (login && login.status() !== 200) {
        throw new Error(`Test account cleanup login failed with HTTP ${login.status()}`);
      }

      if (login) this.setLogin(account, await login.json());
      if (!account.userPk || !account.accessToken) {
        throw new Error("Test account cleanup is missing its API credentials");
      }

      const response = await this.request.delete(
        `${backendUrl}/users/${account.userPk}`,
        { headers: this.authorization(account) },
      );
      if (![204, 401, 404].includes(response.status())) {
        throw new Error(`Test account cleanup failed with HTTP ${response.status()}`);
      }
    }
  }

  private async login(account: TestAccount) {
    const response = await this.request.post(`${backendUrl}/auth/login`, {
      data: { email: account.email, password: account.password },
    });
    if (response.status() !== 200) {
      throw new Error(`Test account login failed with HTTP ${response.status()}`);
    }
    this.setLogin(account, await response.json());
  }

  private setLogin(account: TestAccount, value: unknown) {
    if (!isLoginResponse(value)) {
      throw new Error("Backend login response is missing test account credentials");
    }
    account.userPk = value.user_pk;
    account.accessToken = value.access_token;
  }

  private authorization(account: TestAccount) {
    if (!account.accessToken) {
      throw new Error("Test account has not logged in");
    }
    return { Authorization: `Bearer ${account.accessToken}` };
  }
}
