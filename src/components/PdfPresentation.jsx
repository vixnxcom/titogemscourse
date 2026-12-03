import { Download, FileText, X } from "lucide-react";

export default function PdfPresentation({
  week,
  material,
  url,
  allowDownload,
  onClose,
}) {
  function downloadPdf() {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.download = `week-${week.weekNumber}-lesson.pdf`;
    link.click();
  }

  return (
    <main className="pdf-presentation" aria-labelledby="pdf-presentation-title">
      <header className="pdf-presentation-header">
        <div className="pdf-presentation-heading">
          <span className="pdf-presentation-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <div>
            <p className="eyebrow">Lesson · Week {week.weekNumber}</p>
            <h1 id="pdf-presentation-title">{material.title}</h1>
          </div>
        </div>

        <div className="pdf-presentation-actions">
          {allowDownload ? (
            <button
              type="button"
              className="secondary-button pdf-download-button"
              onClick={downloadPdf}
              title="Download PDF"
            >
              <Download size={17} aria-hidden="true" />
              <span>Download</span>
            </button>
          ) : null}
          <button
            className="icon-button pdf-close-button"
            type="button"
            onClick={onClose}
            title="Close lesson"
          >
            <X size={20} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      </header>

      <section className="pdf-file-viewer" aria-label="Course PDF">
        <iframe
          className="pdf-file-frame"
          title={material.title}
          src={url}
        />
      </section>
    </main>
  );
}
