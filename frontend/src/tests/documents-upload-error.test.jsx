import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureApiClient } from "../lib/api.js";
import { documentsApi } from "../features/documents/api/documents.api.js";

const jsonResponse = (status, body) =>
  new Response(JSON.stringify(body), { status });

const RAW_500_BODY = {
  message:
    "File extraction service error: Embedding request to http://localhost:11434/api/embed failed: fetch failed",
  error:
    "File extraction service error: Embedding request to http://localhost:11434/api/embed failed: fetch failed",
};

describe("documents.api — upload error mapping", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    configureApiClient({
      getAccessToken: () => "test-token",
      refresh: async () => null,
      onUnauthorized: () => {},
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const file = () =>
    new File(["%PDF-1.4"], "notes.pdf", { type: "application/pdf" });

  it("hides a 5xx backend message behind the generic text", async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, RAW_500_BODY));

    await expect(documentsApi.upload(file())).rejects.toMatchObject({
      name: "ApiError",
      message: "Failed to upload file",
      status: 500,
    });
  });

  it("keeps the real cause on the error for console logging", async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, RAW_500_BODY));

    await expect(documentsApi.upload(file())).rejects.toMatchObject({
      payload: RAW_500_BODY,
    });
  });

  it("keeps a specific 4xx message instead of genericizing it", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(403, { success: false, message: "Awaiting verification" }),
    );

    await expect(documentsApi.upload(file())).rejects.toMatchObject({
      name: "ApiError",
      message: "Awaiting verification",
      status: 403,
    });
  });

  it("genericizes a transport failure (backend unreachable)", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(documentsApi.upload(file())).rejects.toMatchObject({
      name: "ApiError",
      message: "Failed to upload file",
      status: 0,
    });
  });
});
