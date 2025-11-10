import React, { useState, useEffect } from "react";
import { PDFDocument } from "pdf-lib";

function App() {
  const [files, setFiles] = useState([]);
  const [mergedPdfUrl, setMergedPdfUrl] = useState(null);
  const [darkMode, setDarkMode] = useState(window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleFileChange = (e) => {
    setFiles([...files, ...Array.from(e.target.files)]);
  };

  const handleDelete = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    if (index === previewUrl) setPreviewUrl(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) return alert("Agrega al menos dos archivos PDF.");

    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save();
    const blob = new Blob([mergedBytes], { type: "application/pdf" });
    setMergedPdfUrl(URL.createObjectURL(blob));
    setPreviewUrl(URL.createObjectURL(blob));
  };

  const handlePreview = (file) => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1 className="title">Unidor de PDFs</h1>
        <label className="theme-switch">
          <input
            type="checkbox"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
          />
          <span className="slider" />
        </label>
      </header>

      <main className="main-container">
        <section className="left-panel">
          <div className="dropzone" onClick={() => document.getElementById("fileInput").click()}>
            <p>Arrastra tus archivos PDF o haz clic para seleccionarlos</p>
            <input id="fileInput" type="file" accept="application/pdf" multiple hidden onChange={handleFileChange} />
          </div>

          <ul className="file-list">
            {files.map((file, i) => (
              <li key={i} className="file-item">
                <span className="file-name" onClick={() => handlePreview(file)}>{file.name}</span>
                <button className="btn-icon delete" onClick={() => handleDelete(i)}>✖</button>
              </li>
            ))}
          </ul>

          <button className="merge-btn" onClick={handleMerge}>Unir PDFs</button>
        </section>

        <section className="right-panel">
          {previewUrl ? (
            <iframe src={previewUrl} title="PDF Preview" className="pdf-viewer" />
          ) : (
            <p className="subtitle">Selecciona un PDF para previsualizarlo</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
