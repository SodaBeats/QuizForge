import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PdfDocumentViewer from "../features/quizzes/components/PdfDocumentViewer.jsx";

const pdfMock = vi.hoisted(() => ({ onLoadSuccess: null }));

vi.mock("react-pdf", () => ({
  Document: ({ children, onLoadSuccess }) => {
    pdfMock.onLoadSuccess = onLoadSuccess;
    return <div>{children}</div>;
  },
  Page: ({ width }) => (
    <div data-testid="pdf-page" data-width={width} />
  ),
  pdfjs: { GlobalWorkerOptions: {} },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PdfDocumentViewer sizing", () => {
  it("resizes PDF pages to the observed container width", () => {
    let resize;
    const observer = {
      observe: vi.fn(),
      disconnect: vi.fn(),
    };
    class MockResizeObserver {
      constructor(callback) {
        resize = callback;
        return observer;
      }
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    render(<PdfDocumentViewer file={new Blob(["pdf"])} />);
    act(() => pdfMock.onLoadSuccess({ numPages: 1 }));

    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-width", "560");

    act(() => resize([{ contentRect: { width: 420 } }]));
    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-width", "420");

    act(() => resize([{ contentRect: { width: 900 } }]));
    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-width", "700");
  });
});
