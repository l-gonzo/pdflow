import React, { useCallback, useState, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { useDropzone } from "react-dropzone";
import { saveAs } from "file-saver";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function PDFMerger() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [theme, setTheme] = useState("light");
    const [previewUrl, setPreviewUrl] = useState(null);
    const [fileName, setFileName] = useState("merged.pdf");
    const [isSorting, setIsSorting] = useState(false);

    // ==== Tema ====
    useEffect(() => {
        const stored = localStorage.getItem("theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const initial = stored || (prefersDark ? "dark" : "light");
        setTheme(initial);
        document.documentElement.setAttribute("data-theme", initial);
    }, []);

    const toggleTheme = () => {
        const next = theme === "light" ? "dark" : "light";
        setTheme(next);
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
    };

    // ==== Drag & Drop de archivos ====
    const onDrop = useCallback((acceptedFiles) => {
        const next = acceptedFiles.map((f) => ({
            file: f,
            name: f.name,
            size: f.size,
            id: crypto.randomUUID(),
        }));
        setFiles((prev) => [...prev, ...next]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { "application/pdf": [] },
    });



    const remove = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

    // ==== Reordenamiento ====
    const handleDragStart = () => setIsSorting(true);

    const handleDragEnd = (result) => {
        setIsSorting(false);
        if (!result.destination) return;
        const reordered = Array.from(files);
        const [moved] = reordered.splice(result.source.index, 1);
        reordered.splice(result.destination.index, 0, moved);
        setFiles(reordered);
    };


    // ==== Vista previa ====
    useEffect(() => {
        if (files.length === 0) {
            setPreviewUrl(null);
            return;
        }
        const generatePreview = async () => {
            try {
                const merged = await PDFDocument.create();
                for (const entry of files) {
                    const donorBytes = await entry.file.arrayBuffer();
                    const donor = await PDFDocument.load(donorBytes);
                    const pages = await merged.copyPages(donor, donor.getPageIndices());
                    pages.forEach((p) => merged.addPage(p));
                }
                const mergedBytes = await merged.save();
                const blob = new Blob([mergedBytes], { type: "application/pdf" });
                const url = URL.createObjectURL(blob);
                setPreviewUrl(url);
            } catch (err) {
                console.error("Error creando vista previa:", err);
            }
        };
        generatePreview();
    }, [files]);

    async function mergePDFs() {
        if (files.length === 0) return alert("Agrega al menos un archivo PDF.");
        setLoading(true);
        try {
            const merged = await PDFDocument.create();
            for (const entry of files) {
                const donorBytes = await entry.file.arrayBuffer();
                const donor = await PDFDocument.load(donorBytes);
                const pages = await merged.copyPages(donor, donor.getPageIndices());
                pages.forEach((p) => merged.addPage(p));
            }
            const mergedBytes = await merged.save();
            const blob = new Blob([mergedBytes], { type: "application/pdf" });
            saveAs(blob, fileName || "merged.pdf");
            setPreviewUrl(URL.createObjectURL(blob));
        } catch {
            alert("Error al unir los PDFs 😢");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        console.log(isDragActive)
    }, [isDragActive])

    useEffect(() => {
        const handleClick = (e) => {
            if (isSorting) {
                e.stopPropagation();
                e.preventDefault();
            }
        };

        document.addEventListener("click", handleClick, true);
        return () => document.removeEventListener("click", handleClick, true);
    }, [isSorting]);

    // Evita que el navegador abra archivos arrastrados fuera del dropzone
useEffect(() => {
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        // Si el drop no fue dentro del área del dropzone, bloquea el comportamiento nativo
        const dropzone = document.querySelector(".dropzone");
        if (!dropzone || !dropzone.contains(e.target)) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("drop", handleDrop);

    return () => {
        window.removeEventListener("dragover", handleDragOver);
        window.removeEventListener("drop", handleDrop);
    };
}, []);


    return (
        <div className="app-fullscreen">
            <div className="theme-toggle">
                <input
                    type="checkbox"
                    id="themeSwitch"
                    checked={theme === "dark"}
                    onChange={toggleTheme}
                />
                <label htmlFor="themeSwitch" className="switch"></label>
            </div>

            <div className="left-panel">
                <header className="text-center mb-6">
                    <h1 className="title">PDF Merger ✨</h1>
                    <p className="subtitle">Une tus PDFs localmente 🔒</p>
                </header>

                <section {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
                    <input {...getInputProps()} />
                    <p className="drop-text">
                        {isDragActive ? "¡Suelta tus archivos aquí! 🚀" : "Arrastra o haz clic para agregar 📂"}
                    </p>

                    <div
                        className="file-list"
                        onDragOver={(e) => {
                            // No bloqueamos el drag externo, solo evitamos que burbujee innecesariamente
                            e.stopPropagation();
                        }}
                        onDrop={(e) => {
                            // Permite que los archivos externos caigan en cualquier parte del dropzone
                            e.stopPropagation();
                        }}
                    >
                        {files.length === 0 ? (
                            <div className="empty">No hay archivos añadidos...</div>
                        ) : (
                            <DragDropContext onDragEnd={handleDragEnd} onDragStart={handleDragStart} style={{height: '100%'}}>
                                <Droppable droppableId="pdfList" style={{height: '100%'}}>
                                    {(provided) => (
                                        <ul {...provided.droppableProps} ref={provided.innerRef} style={{height: '100%'}}>
                                            {files.map((f, i) => (
                                                <Draggable key={f.id} draggableId={f.id} index={i}>
                                                    {(prov, snapshot) => (
                                                        <li
                                                            ref={prov.innerRef}
                                                            {...prov.draggableProps}
                                                            {...prov.dragHandleProps}
                                                            className={`file-item ${snapshot.isDragging ? "dragging" : ""}`}
                                                            // 👇 evita abrir file picker al hacer clic o drag dentro del item
                                                            onClick={(e) => e.stopPropagation()}
                                                            onDragStart={(e) => e.stopPropagation()}
                                                            onDragOver={(e) => e.stopPropagation()}
                                                            onDrop={(e) => e.stopPropagation()}
                                                        >
                                                            <div className="filename">
                                                                <span>{f.name}</span>
                                                                <small>{(f.size / 1024).toFixed(1)} KB</small>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation(); // también evita abrir file picker
                                                                    remove(i);
                                                                }}
                                                                className="remove-btn"
                                                            >
                                                                ✕
                                                            </button>
                                                        </li>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </ul>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        )}
                    </div>
                </section>


                <label>File name:</label>
                <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="Nombre del archivo final..."
                    className="filename-input"
                />

                <button onClick={mergePDFs} disabled={loading} className={`merge-btn ${loading ? "loading" : ""}`}>
                    {loading ? "Procesando..." : "Descargar PDF unido 💫"}
                </button>
            </div >

            <div className="right-panel">
                {previewUrl ? (
                    <iframe src={previewUrl} title="PDF Preview" className="pdf-viewer" />
                ) : (
                    <p className="subtitle">Vista previa aparecerá aquí 📖</p>
                )}
            </div>
        </div >
    );
}
