import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";

export default function DocxDocumentViewer({ file, zoom = 1 }) {
  const containerRef = useRef(null);
  const [renderState, setRenderState] = useState({ file, error: false });
  const zoomRef = useRef(zoom);
  const fitRef = useRef(null);

  if (renderState.file !== file) {
    setRenderState({ file, error: false });
  }

  const error = renderState.file === file && renderState.error;

  // Re-fit when the zoom level changes — the ResizeObserver below only
  // fires on container resize, not on zoom. fit() lives in fitRef because
  // it closes over naturalWidth measured inside the render effect, which
  // must only re-run when `file` changes. naturalWidth is deliberately
  // never re-measured: CSS zoom inflates offsetWidth.
  useEffect(() => {
    zoomRef.current = zoom;
    fitRef.current?.();
  }, [zoom]);

  useEffect(() => {
    const outer = containerRef.current;
    if (!outer) return;

    let active = true;
    let observer;
    const container = document.createElement("div");
    outer.append(container);

    renderAsync(file, container, undefined, { inWrapper: false })
      .then(() => {
        if (!active) return;

        // natural (unscaled) page width, measured once after render
        const pages = [...container.querySelectorAll("section.docx")];
        const naturalWidth = Math.max(0, ...pages.map((p) => p.offsetWidth));
        if (!naturalWidth) return;

        const fit = () => {
          const scale =
            Math.min(1, outer.clientWidth / naturalWidth) * zoomRef.current;
          container.style.zoom = String(scale);
        };

        fitRef.current = fit;
        fit();
        observer = new ResizeObserver(fit);
        observer.observe(outer);
      })
      .catch(() => {
        if (active) {
          setRenderState((current) =>
            current.file === file ? { ...current, error: true } : current,
          );
        }
      });

    return () => {
      active = false;
      fitRef.current = null;
      observer?.disconnect();
      container.remove();
    };
  }, [file]);

  return (
    <>
      <div
        ref={containerRef}
        // When zoomed, overflow must propagate to FileViewer's scroll body
        // (overflow-y-auto computes overflow-x to auto) so drag panning can
        // move both axes on one element. At 100% the inner horizontal
        // scrollbar behaves exactly as before.
        className={`w-full min-w-0 ${
          zoom > 1 ? "overflow-visible" : "overflow-x-auto"
        } [&_section]:mx-auto [&_section]:mb-4 [&_section]:bg-white [&_section]:shadow`}
      />
      {error && (
        <p role="alert" className="text-center text-sm text-red-400">
          Failed to render this DOCX file
        </p>
      )}
    </>
  );
}
