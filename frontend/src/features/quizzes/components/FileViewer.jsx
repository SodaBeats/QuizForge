import { lazy, Suspense, useState } from "react";
import { Spinner } from "../../../components/ui/Spinner";
import {
  useDocumentContent,
  useDocumentDownload,
} from "../../documents/api/queries.js";
import { NoFileIcon } from "./NoFileIcon";
import { TokenUsageLine } from "./TokenUsageLine";

const PdfDocumentViewer = lazy(() => import("./PdfDocumentViewer.jsx"));
const DocxDocumentViewer = lazy(() => import("./DocxDocumentViewer.jsx"));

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
                onClick={() => setIsOriginalView(false)}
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
                onClick={() => setIsOriginalView(true)}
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
      <div className="flex-1 min-h-0 overflow-y-auto p-4 file-viewer-scroll">
        {isLoading ? (
          <div
            role="status"
            aria-label="Loading file"
            className="h-full flex items-center justify-center"
          >
            <Spinner />
          </div>
        ) : showOriginalFile && downloadQuery.isError ? (
          <div role="alert" className="h-full flex items-center justify-center">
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
              <PdfDocumentViewer file={downloadQuery.data.blob} />
            ) : (
              <DocxDocumentViewer file={downloadQuery.data.blob} />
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
  );
}
