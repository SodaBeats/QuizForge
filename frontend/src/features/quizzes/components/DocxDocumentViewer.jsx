import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";

export default function DocxDocumentViewer({ file }) {
  const containerRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const container = document.createElement("div");
    containerRef.current?.append(container);

    renderAsync(file, container).catch(() => {
      if (active) setError(true);
    });

    return () => {
      active = false;
      container.remove();
    };
  }, [file]);

  if (error) {
    return (
      <p role="alert" className="text-center text-sm text-red-400">
        Failed to render this DOCX file
      </p>
    );
  }

  return <div ref={containerRef} className="min-w-0 overflow-x-auto" />;
}
