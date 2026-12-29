import { expect, test as base } from "@playwright/test";

import { DatabaseFixture } from "./database";

export const test = base.extend<{ database: DatabaseFixture }>({
  database: async ({ request }, use) => {
    const database = new DatabaseFixture(request);
    try {
      await use(database);
    } finally {
      await database.cleanup();
    }
  },
});

export { expect };
