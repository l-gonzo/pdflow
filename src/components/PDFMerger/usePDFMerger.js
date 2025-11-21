import { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";

export function usePDFMerger() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [theme, setTheme] = useState("light");
    const [previewUrl, setPreviewUrl] = useState(null);
    const [fileName, setFileName] = useState("merged.pdf");
    const [isSorting, setIsSorting] = useState(false);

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

    const handleDragStart = () => setIsSorting(true);
    const handleDragEnd = (result) => {
        setIsSorting(false);
        if (!result.destination) return;
        const reordered = Array.from(files);
        const [moved] = reordered.splice(result.source.index, 1);
        reordered.splice(result.destination.index, 0, moved);
        setFiles(reordered);
    };

    useEffect(() => {
        if (files.length === 0) return setPreviewUrl(null);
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
                setPreviewUrl(URL.createObjectURL(blob));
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

    return {
        files,
        loading,
        theme,
        toggleTheme,
        previewUrl,
        fileName,
        setFileName,
        getRootProps,
        getInputProps,
        isDragActive,
        remove,
        handleDragStart,
        handleDragEnd,
        mergePDFs,
    };
}
