import React from "react";
import { usePDFMerger } from "./usePDFMerger";
import Sidebar from "./Sidebar";
import DropZone from "./DropZone";
import FileList from "./FileList";
import PDFPreview from "./PDFPreview";
import "./styles.css";

export default function PDFMerger() {
    const merger = usePDFMerger();

    return (
        <div className="app-fullscreen">
            <Sidebar theme={merger.theme} toggleTheme={merger.toggleTheme} />

            <div className="main-content">
                <div className="left-panel">
                    <DropZone onDrop={merger.onDrop} isDragActive={merger.isDragActive} getRootProps={merger.getRootProps} getInputProps={merger.getInputProps}>
                        <FileList
                            files={merger.files}
                            onRemove={merger.remove}
                            onDragStart={merger.handleDragStart}
                            onDragEnd={merger.handleDragEnd}
                        />
                    </DropZone>

                    <label>Nombre del archivo:</label>
                    <input
                        type="text"
                        value={merger.fileName}
                        onChange={(e) => merger.setFileName(e.target.value)}
                        placeholder="Nombre del archivo final..."
                        className="filename-input"
                    />

                    <button onClick={merger.mergePDFs} disabled={merger.loading} className={`merge-btn ${merger.loading ? "loading" : ""}`}>
                        {merger.loading ? "Procesando..." : "Descargar PDF unido"}
                    </button>
                </div>

                <PDFPreview previewUrl={merger.previewUrl} />
            </div>
        </div>
    );
}
