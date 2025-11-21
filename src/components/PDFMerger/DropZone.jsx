import React from "react";
import { FaUpload } from "react-icons/fa";

export default function DropZone({ getRootProps, getInputProps, isDragActive, children }) {
    return (
        <section {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
            <input {...getInputProps()} />
            <p className="drop-text flex items-center justify-center gap-2">
                <FaUpload /> {isDragActive ? "Suelta tus archivos aquí" : "Arrastra o haz clic para agregar"}
            </p>
            {children}
        </section>
    );
}
