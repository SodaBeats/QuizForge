import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function PdfDocumentViewer({ file }) {
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(560);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!containerRef.current || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(
        Math.max(1, Math.min(700, Math.floor(entry.contentRect.width))),
      );
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  if (error) {
    return (
      <p role="alert" className="text-center text-sm text-red-400">
        Failed to render this PDF file
      </p>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex w-full min-w-0 flex-col items-center gap-4"
    >
      <Document
        file={file}
        onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        onLoadError={setError}
        loading={<p className="text-sm text-muted">Loading PDF...</p>}
        error={
          <p role="alert" className="text-sm text-red-400">
            Failed to render this PDF file
          </p>
        }
      >
        {Array.from({ length: pageCount }, (_, index) => (
          <Page
            key={index + 1}
            pageNumber={index + 1}
            width={containerWidth}
            renderAnnotationLayer={false}
          />
        ))}
      </Document>
    </div>
  );
}
