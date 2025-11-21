import React from "react";
import { FaBookOpen } from "react-icons/fa";

export default function PDFPreview({ previewUrl }) {
    return (
        <div className="right-panel">
            {previewUrl ? (
                <iframe src={previewUrl} title="PDF Preview" className="pdf-viewer" />
            ) : (
                <p className="subtitle flex items-center justify-center gap-2">
                    <FaBookOpen /> Vista previa aparecerá aquí
                </p>
            )}
        </div>
    );
}
