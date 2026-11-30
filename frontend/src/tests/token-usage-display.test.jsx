import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FileViewer } from "../features/quizzes/components/FileViewer";
import { QuestionEditor } from "../features/quizzes/components/QuestionEditor";
import { tokenUsageApi } from "../features/quizzes/api/tokenUsage.api";
import { documentsApi } from "../features/documents/api/documents.api.js";

vi.mock("../features/quizzes/components/PdfDocumentViewer.jsx", () => ({
  default: () => <div>PDF preview</div>,
}));
vi.mock("../features/quizzes/components/DocxDocumentViewer.jsx", () => ({
  default: () => <div>DOCX preview</div>,
}));

const renderWithClient = (ui) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {ui}
    </QueryClientProvider>,
  );

const underLimit = {
  embedding: { used: 12000, limit: 50000 },
  generation: { used: 48000, limit: 50000 },
};

const renderQuestionEditor = () =>
  renderWithClient(
    <QuestionEditor
      selectedQuestion={null}
      setSelectedQuestionId={() => {}}
      quizMetadata={null}
      onGenerationStart={() => {}}
      onGenerationComplete={() => {}}
    />,
  );

beforeEach(() => {
  vi.spyOn(tokenUsageApi, "get").mockResolvedValue(underLimit);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("FileViewer header — embedding token usage", () => {
  it("shows the used/limit numbers under the daily limit", async () => {
    renderWithClient(<FileViewer selectedFile={null} />);

    const line = await screen.findByText(
      "Embedding: 12,000 / 50,000 tokens",
    );
    expect(line).toBeInTheDocument();
    expect(line).toHaveClass("text-muted");
    expect(line).not.toHaveClass("text-red-400");
  });

  it("turns red with an over-limit suffix once usage exceeds the limit", async () => {
    tokenUsageApi.get.mockResolvedValue({
      embedding: { used: 60000, limit: 50000 },
      generation: { used: 0, limit: 50000 },
    });
    renderWithClient(<FileViewer selectedFile={null} />);

    const line = await screen.findByText(
      "Embedding: 60,000 / 50,000 tokens — over daily limit",
    );
    expect(line).toHaveClass("text-red-400");
  });

  it("hides the numbers when the usage query fails, keeping the header", async () => {
    tokenUsageApi.get.mockRejectedValue(new Error("usage down"));
    renderWithClient(<FileViewer selectedFile={null} />);

    expect(screen.getByText("File viewer")).toBeInTheDocument();
    expect(screen.queryByText(/Embedding:/)).toBeNull();
  });
});

describe("FileViewer — original file preview", () => {
  const selectedPdf = {
    id: 21,
    name: "source.pdf",
    type: "application/pdf",
  };

  it("does not download the original file until the user switches views", async () => {
    vi.spyOn(documentsApi, "content").mockResolvedValue({
      content: "Extracted document text",
    });
    const download = vi.spyOn(documentsApi, "download").mockResolvedValue({
      blob: new Blob(["pdf bytes"]),
      mimeType: "application/pdf",
    });

    renderWithClient(<FileViewer selectedFile={selectedPdf} />);

    expect(await screen.findByText("Extracted document text")).toBeInTheDocument();
    expect(download).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Show original file" }));
    expect(await screen.findByRole("button", { name: "Show extracted text" }))
      .toBeInTheDocument();
    expect(download).toHaveBeenCalledWith(selectedPdf.id);
    expect(await screen.findByText("PDF preview")).toBeInTheDocument();
  });

  it("renders a DOCX response using its downloaded MIME type", async () => {
    vi.spyOn(documentsApi, "content").mockResolvedValue({
      content: "Extracted document text",
    });
    vi.spyOn(documentsApi, "download").mockResolvedValue({
      blob: new Blob(["docx bytes"]),
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    renderWithClient(
      <FileViewer
        selectedFile={{
          id: 22,
          name: "source.docx",
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Show original file" }));

    expect(await screen.findByText("DOCX preview")).toBeInTheDocument();
  });

  it("shows a loading state while the original file is downloading", async () => {
    vi.spyOn(documentsApi, "content").mockResolvedValue({
      content: "Extracted document text",
    });
    let resolveDownload;
    vi.spyOn(documentsApi, "download").mockReturnValue(
      new Promise((resolve) => {
        resolveDownload = resolve;
      }),
    );

    renderWithClient(<FileViewer selectedFile={selectedPdf} />);
    fireEvent.click(await screen.findByRole("button", { name: "Show original file" }));

    expect(await screen.findByRole("status", { name: "Loading file" }))
      .toBeInTheDocument();
    resolveDownload({
      blob: new Blob(["file bytes"]),
      mimeType: "application/octet-stream",
    });
  });

  it("shows a download error and leaves extracted text available", async () => {
    vi.spyOn(documentsApi, "content").mockResolvedValue({
      content: "Extracted document text",
    });
    vi.spyOn(documentsApi, "download").mockRejectedValue(
      new Error("Download failed"),
    );

    renderWithClient(<FileViewer selectedFile={selectedPdf} />);
    fireEvent.click(await screen.findByRole("button", { name: "Show original file" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Download failed");
    fireEvent.click(screen.getByRole("button", { name: "Show extracted text" }));
    expect(screen.getByText("Extracted document text")).toBeInTheDocument();
  });

  it("hides the preview toggle when the downloaded MIME type is unsupported", async () => {
    vi.spyOn(documentsApi, "content").mockResolvedValue({
      content: "Extracted document text",
    });
    vi.spyOn(documentsApi, "download").mockResolvedValue({
      blob: new Blob(["file bytes"]),
      mimeType: "application/octet-stream",
    });

    renderWithClient(<FileViewer selectedFile={selectedPdf} />);
    fireEvent.click(await screen.findByRole("button", { name: "Show original file" }));

    expect(await screen.findByText("Extracted document text")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Show original file" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Show extracted text" })).toBeNull();
  });
});

describe("documentsApi.download", () => {
  it("requests the binary download endpoint and returns its MIME type", async () => {
    const blob = new Blob(["pdf bytes"]);
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      headers: { get: () => "application/pdf; charset=binary" },
      blob: vi.fn().mockResolvedValue(blob),
    });

    await expect(documentsApi.download(21)).resolves.toEqual({
      blob,
      mimeType: "application/pdf",
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/documents\/21\/download$/),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("surfaces API errors from the download endpoint", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: "document not found" }),
    });

    await expect(documentsApi.download(21)).rejects.toMatchObject({
      message: "document not found",
      status: 404,
    });
  });
});

describe("QuestionEditor header — generation token usage", () => {
  it("shows the used/limit numbers under the daily limit", async () => {
    renderQuestionEditor();

    const line = await screen.findByText(
      "Generation: 48,000 / 50,000 tokens",
    );
    expect(line).toBeInTheDocument();
    expect(line).toHaveClass("text-muted");
  });

  it("turns red with an over-limit suffix once usage exceeds the limit", async () => {
    tokenUsageApi.get.mockResolvedValue({
      embedding: { used: 0, limit: 50000 },
      generation: { used: 75000, limit: 50000 },
    });
    renderQuestionEditor();

    const line = await screen.findByText(
      "Generation: 75,000 / 50,000 tokens — over daily limit",
    );
    expect(line).toHaveClass("text-red-400");
  });
});
