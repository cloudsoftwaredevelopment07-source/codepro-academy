import { beforeEach, describe, expect, it, vi } from "vitest";
import { MockExecutionProvider } from "@/lib/execution/mock-provider";
import { resetMemoryLimiter } from "@/lib/ratelimit/limiter";

vi.mock("@/lib/auth/require-user", () => ({
  getOptionalUser: vi.fn(),
}));

import { getOptionalUser } from "@/lib/auth/require-user";
import { handleExecute } from "@/lib/execution/handle-execute";

const mockedUser = vi.mocked(getOptionalUser);

describe("/api/execute", () => {
  beforeEach(() => {
    resetMemoryLimiter();
    mockedUser.mockReset();
  });

  it("responde 401 sin sesión", async () => {
    mockedUser.mockResolvedValue(null);
    const response = await handleExecute(
      new Request("http://localhost/api/execute", {
        method: "POST",
        body: JSON.stringify({ language: "python", code: "print(1)" }),
      }),
      new MockExecutionProvider(),
    );
    expect(response.status).toBe(401);
  });

  it("responde 400 con payload inválido", async () => {
    mockedUser.mockResolvedValue({ id: "user-1", email: "a@b.c" });
    const response = await handleExecute(
      new Request("http://localhost/api/execute", {
        method: "POST",
        body: JSON.stringify({ language: "ruby", code: "" }),
      }),
      new MockExecutionProvider(),
    );
    expect(response.status).toBe(400);
  });

  it("responde 429 al superar el límite", async () => {
    mockedUser.mockResolvedValue({ id: "user-rate", email: "a@b.c" });
    const provider = new MockExecutionProvider();
    let last = 200;
    for (let i = 0; i < 16; i += 1) {
      const response = await handleExecute(
        new Request("http://localhost/api/execute", {
          method: "POST",
          body: JSON.stringify({ language: "java", code: "void main(){}" }),
        }),
        provider,
      );
      last = response.status;
    }
    expect(last).toBe(429);
  });
});
