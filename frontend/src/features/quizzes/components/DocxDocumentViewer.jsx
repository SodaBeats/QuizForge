import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";

export default function DocxDocumentViewer({ file }) {
  const containerRef = useRef(null);
  const [renderState, setRenderState] = useState({ file, error: false });

  if (renderState.file !== file) {
    setRenderState({ file, error: false });
  }

  const error = renderState.file === file && renderState.error;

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
          const scale = Math.min(1, outer.clientWidth / naturalWidth);
          container.style.zoom = String(scale);
        };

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
      observer?.disconnect();
      container.remove();
    };
  }, [file]);

  return (
    <>
      <div
        ref={containerRef}
        className="w-full min-w-0 overflow-x-auto [&_section]:mx-auto [&_section]:mb-4 [&_section]:bg-white [&_section]:shadow"
      />
      {error && (
        <p role="alert" className="text-center text-sm text-red-400">
          Failed to render this DOCX file
        </p>
      )}
    </>
  );
}
