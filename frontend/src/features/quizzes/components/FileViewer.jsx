import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Spinner } from "../../../components/ui/Spinner";
import {
  useDocumentContent,
  useDocumentDownload,
} from "../../documents/api/queries.js";
import { NoFileIcon } from "./NoFileIcon";
import { TokenUsageLine } from "./TokenUsageLine";

const PdfDocumentViewer = lazy(() => import("./PdfDocumentViewer.jsx"));
const DocxDocumentViewer = lazy(() => import("./DocxDocumentViewer.jsx"));

// Zoom ladder for the original-file previews (percent). One ctrl+wheel
// gesture steps exactly one entry (see the wheel effect below).
const ZOOM_STEPS = [50, 75, 100, 125, 150, 200, 300];
const DEFAULT_ZOOM_INDEX = ZOOM_STEPS.indexOf(100);
const ZOOM_STEP_THRESHOLD = 40; // accumulated deltaY needed to step
const ZOOM_STEP_LOCK_MS = 200; // min gap between steps → one step per gesture

const getPreviewType = (mimeType) => {
  const normalizedType = mimeType?.split(";")[0].trim().toLowerCase();
  if (normalizedType === "application/pdf") return "pdf";
  if (
    normalizedType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "docx";
  }
  return null;
};

// MAIN COMPONENT -------------------------------------------------------------
export function FileViewer({ selectedFile }) {
  return (
    <FileViewerPanel
      key={selectedFile?.id ?? "no-file"}
      selectedFile={selectedFile}
    />
  );
}

function FileViewerPanel({ selectedFile }) {
  const [isOriginalView, setIsOriginalView] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [isPanning, setIsPanning] = useState(false);
  const scrollBodyRef = useRef(null);
  const panStartRef = useRef({ x: 0, y: 0 });
  const { data, isFetching, error } = useDocumentContent(selectedFile?.id);
  const downloadQuery = useDocumentDownload(selectedFile?.id, {
    enabled: isOriginalView,
  });

  const selectedFilePreviewType = getPreviewType(selectedFile?.type);
  const downloadedFilePreviewType = getPreviewType(downloadQuery.data?.mimeType);
  const canToggleFileView =
    selectedFilePreviewType !== null &&
    (!downloadQuery.data || downloadedFilePreviewType !== null);
  const showOriginalFile =
    isOriginalView &&
    (!downloadQuery.data || downloadedFilePreviewType !== null);
  const isLoading = showOriginalFile
    ? downloadQuery.isFetching
    : isFetching;

  const zoomLevel = ZOOM_STEPS[zoomIndex];
  const zoom = zoomLevel / 100;

  // Ctrl/Cmd + wheel zooms the original-file preview one ladder step per
  // gesture. React attaches onWheel passively, so this must be a native
  // non-passive listener to preventDefault() and stop the browser's own
  // ctrl+wheel page zoom. Plain wheel keeps scrolling normally (early return
  // without preventDefault).
  useEffect(() => {
    const body = scrollBodyRef.current;
    if (!body || !showOriginalFile) return;

    let accumulated = 0;
    let lastStepAt = 0;

    const onWheel = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();

      const now = Date.now();
      if (now - lastStepAt < ZOOM_STEP_LOCK_MS) {
        accumulated = 0;
        return;
      }
      accumulated += event.deltaY;
      if (Math.abs(accumulated) < ZOOM_STEP_THRESHOLD) return;

      const direction = accumulated > 0 ? -1 : 1; // scroll up = zoom in
      accumulated = 0;
      lastStepAt = now;
      setZoomIndex((current) =>
        Math.min(ZOOM_STEPS.length - 1, Math.max(0, current + direction)),
      );
    };

    body.addEventListener("wheel", onWheel, { passive: false });
    return () => body.removeEventListener("wheel", onWheel);
  }, [showOriginalFile]);

  // Clicking a view toggle resets zoom (and scroll back to top-left), but
  // only when the view actually changes — re-clicking the active toggle must
  // not wipe the current zoom. File changes don't need a reset: FileViewer
  // remounts the panel via its `key` prop.
  const handleViewToggle = (showOriginal) => {
    if (showOriginal !== isOriginalView) {
      setZoomIndex(DEFAULT_ZOOM_INDEX);
      const body = scrollBodyRef.current;
      if (body) {
        body.scrollTop = 0;
        body.scrollLeft = 0;
      }
    }
    setIsOriginalView(showOriginal);
  };

  // Click-and-hold drag panning, only above 100% zoom. Native scroll bounds
  // provide the clamp to content edges for free. Pointer capture keeps the
  // move/up events flowing even when the pointer leaves the panel. Touch is
  // excluded: native touch scrolling already pans the content (with momentum).
  const handlePointerDown = (event) => {
    if (zoom <= 1 || event.button !== 0 || event.pointerType === "touch") return;
    event.preventDefault(); // blocks text-selection start (trade-off #1)
    panStartRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsPanning(true);
  };

  const handlePointerMove = (event) => {
    if (!isPanning) return;
    const body = scrollBodyRef.current;
    if (!body) return;
    const { x, y } = panStartRef.current;
    body.scrollLeft -= event.clientX - x;
    body.scrollTop -= event.clientY - y;
    panStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  return (
    <div className="flex-1 min-h-0 ml-0 mr-3 my-3 flex flex-col font-body rounded-lg bg-surface overflow-hidden border border-accent">
      <div className="p-3.5 bg-specialsurface border-b border-muted/20 flex justify-between items-start gap-3">
        <div>
          <h2 className="text-sm font-display font-semibold text-inkondark">
            {selectedFile ? selectedFile.name : "File viewer"}
          </h2>
          <p className="text-xs text-muted mt-0.5">
            {showOriginalFile ? "Original file" : "Extracted text"}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <TokenUsageLine kind="embedding" />
          {canToggleFileView && (
            <div
              className="flex rounded-md border border-muted divide-x divide-muted overflow-hidden"
              role="group"
              aria-label="File view"
            >
              <button
                type="button"
                aria-pressed={!showOriginalFile}
                onClick={() => handleViewToggle(false)}
                className={`px-3 py-1 text-xs font-body transition-colors ${
                  !showOriginalFile
                    ? "bg-accent text-inkondark font-medium"
                    : "text-muted hover:bg-darkslate hover:text-inkondark"
                }`}
              >
                Extracted text
              </button>
              <button
                type="button"
                aria-pressed={showOriginalFile}
                onClick={() => handleViewToggle(true)}
                className={`px-3 py-1 text-xs font-body transition-colors ${
                  showOriginalFile
                    ? "bg-accent text-inkondark font-medium"
                    : "text-muted hover:bg-darkslate hover:text-inkondark"
                }`}
              >
                Original file
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="relative flex-1 min-h-0">
        {showOriginalFile && zoomLevel !== 100 && (
          <div
            aria-label={`Zoom ${zoomLevel}%`}
            className="absolute top-3 right-3 z-10 rounded-md border border-muted bg-specialsurface px-2 py-0.5 text-xs font-body text-inkondark"
          >
            {zoomLevel}%
          </div>
        )}
        <div
          ref={scrollBodyRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
          className={`h-full overflow-y-auto p-4 file-viewer-scroll${
            zoom > 1 ? " cursor-grab" : ""
          }${isPanning ? " cursor-grabbing select-none" : ""}`}
        >
          {isLoading ? (
            <div
              role="status"
              aria-label="Loading file"
              className="h-full flex items-center justify-center"
            >
              <Spinner />
            </div>
          ) : showOriginalFile && downloadQuery.isError ? (
            <div
              role="alert"
              className="h-full flex items-center justify-center"
            >
              <div className="rounded-md bg-ink border border-red-400/50 px-5 py-4">
                <p className="text-red-400 text-sm font-mono text-center">
                  {downloadQuery.error.message || "Failed to download this file"}
                </p>
              </div>
            </div>
          ) : showOriginalFile ? (
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center">
                  <Spinner />
                </div>
              }
            >
              {downloadedFilePreviewType === "pdf" ? (
                <PdfDocumentViewer
                  file={downloadQuery.data.blob}
                  zoom={zoom}
                />
              ) : (
                <DocxDocumentViewer
                  file={downloadQuery.data.blob}
                  zoom={zoom}
                />
              )}
            </Suspense>
          ) : error ? (
            <div className="h-full flex items-center justify-center">
              <div className="rounded-md bg-ink border border-red-400/50 px-5 py-4">
                <p className="text-red-400 text-sm font-mono text-center">
                  {error.message || "Failed to load this file"}
                </p>
              </div>
            </div>
          ) : data?.content ? (
            <div className="font-body text-inkondark text-sm sm:text-[15px] whitespace-pre-wrap leading-[1.8] break-words">
              {data.content}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <NoFileIcon />
                <p className="text-inkondark text-sm font-mono">
                  No file selected
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
