import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { FaFilePdf, FaTrash } from "react-icons/fa";
import { MdPictureAsPdf } from "react-icons/md";

export default function FileList({ files, onRemove, onDragStart, onDragEnd }) {
    if (files.length === 0) return <div className="empty">No hay archivos añadidos...</div>;

    return (
        <DragDropContext onDragEnd={onDragEnd} onDragStart={onDragStart}>
            <Droppable droppableId="pdfList">
                {(provided) => (
                    <ul {...provided.droppableProps} ref={provided.innerRef}>
                        {files.map((f, i) => (
                            <Draggable key={f.id} draggableId={f.id} index={i}>
                                {(prov, snapshot) => (
                                    <li
                                        ref={prov.innerRef}
                                        {...prov.draggableProps}
                                        {...prov.dragHandleProps}
                                        className={`file-item ${snapshot.isDragging ? "dragging" : ""}`}
                                    >
                                        <div className="filename flex items-center justify-between w-full">
                                            <span className="flex items-center gap-2">
                                                <MdPictureAsPdf color="#d32f2f" /> {f.name}
                                            </span>
                                            <small>{(f.size / 1024).toFixed(1)} KB</small>
                                        </div>
                                        <button onClick={() => onRemove(i)} className="remove-btn" title="Eliminar">
                                            <FaTrash />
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
    );
}
