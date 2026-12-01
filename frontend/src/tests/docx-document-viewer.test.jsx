import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DocxDocumentViewer from "../features/quizzes/components/DocxDocumentViewer.jsx";

const docxMock = vi.hoisted(() => ({
  renderAsync: vi.fn(() => Promise.resolve()),
}));

vi.mock("docx-preview", () => ({
  renderAsync: docxMock.renderAsync,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("DocxDocumentViewer sizing", () => {
  it("allows document pages to use the viewer width", () => {
    render(<DocxDocumentViewer file={new Blob(["docx"])} />);

    expect(docxMock.renderAsync).toHaveBeenCalledWith(
      expect.any(Blob),
      expect.any(HTMLDivElement),
      undefined,
      { ignoreWidth: true },
    );
  });

  it("keeps the viewer mounted and clears a previous error when the file changes", async () => {
    const firstFile = new Blob(["first"]);
    const nextFile = new Blob(["next"]);
    docxMock.renderAsync.mockRejectedValueOnce(new Error("render failed"));

    const { container, rerender } = render(
      <DocxDocumentViewer file={firstFile} />,
    );

    await screen.findByRole("alert");
    const viewer = container.querySelector("div");
    expect(viewer).toBeInTheDocument();

    rerender(<DocxDocumentViewer file={nextFile} />);

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
    expect(container.querySelector("div")).toBe(viewer);
    expect(docxMock.renderAsync).toHaveBeenLastCalledWith(
      nextFile,
      expect.any(HTMLDivElement),
      undefined,
      { ignoreWidth: true },
    );
  });
});
