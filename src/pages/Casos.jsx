
import { useEffect, useState } from "react";
import {
    DragDropContext,
    Droppable,
    Draggable
} from "@hello-pangea/dnd";

const API = "https://sigo-gn-server-1350.onrender.com";

const estados = [
    "Reportado",
    "En revisión",
    "Resuelto"
];

function tiempoTranscurrido(fecha) {
    if (!fecha) return "Sin fecha registrada";

    const diferencia = Date.now() - new Date(fecha).getTime();

    if (Number.isNaN(diferencia) || diferencia < 0) {
        return "Fecha no disponible";
    }

    const minutos = Math.floor(diferencia / 60000);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (dias > 0) return `${dias} día(s)`;
    if (horas > 0) return `${horas} hora(s)`;

    return `${minutos} minuto(s)`;
}

function Casos() {
    const [casos, setCasos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const usuarioGuardado = localStorage.getItem("sigoUsuario");
    const usuario = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;

    const rol = usuario?.rol;

    const puedeMover =
        rol === "Moderador" || rol === "Administrador";

    const cargarCasos = async () => {
        try {
            setError("");

            const respuesta = await fetch(`${API}/casos`);

            if (!respuesta.ok) {
                throw new Error("No se pudieron obtener los casos");
            }

            const datos = await respuesta.json();
            setCasos(datos);
        } catch {
            setError("No se pudo conectar con el servidor.");
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
    const obtenerCasos = async () => {
        try {
            const respuesta = await fetch(`${API}/casos`);

            if (!respuesta.ok) {
                throw new Error("Error al obtener los casos");
            }

            const datos = await respuesta.json();
            setCasos(datos);
        } catch {
            setError("No se pudo conectar con el servidor.");
        } finally {
            setCargando(false);
        }
    };

    obtenerCasos();
}, []);

    const cambiarEstado = async (resultado) => {
        if (!puedeMover) {
            alert("No tienes permiso para mover los casos.");
            return;
        }

        const { source, destination, draggableId } = resultado;

        if (!destination) return;

        if (source.droppableId === destination.droppableId) return;

        try {
            const respuesta = await fetch(
                `${API}/casos/${draggableId}/estado`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "x-rol": rol
                    },
                    body: JSON.stringify({
                        estado: destination.droppableId
                    })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                alert(datos.mensaje || "No se pudo cambiar el estado.");
                await cargarCasos();
                return;
            }

            setCasos((anteriores) =>
                anteriores.map((caso) =>
                    caso.folio === draggableId ? datos.caso : caso
                )
            );
        } catch {
            alert("Error al conectar con el servidor.");
            await cargarCasos();
        }
    };

    return (
        <div style={estilos.contenedor}>
            <div style={estilos.encabezado}>
                <div>
                    <h1 style={estilos.titulo}>
                        Expedientes de plagio
                    </h1>

                    <p style={estilos.subtitulo}>
                        Tablero de seguimiento de casos reportados
                    </p>

                    <p style={estilos.rol}>
                        Rol actual: <strong>{rol || "Sin rol"}</strong>
                    </p>

                    {!puedeMover && (
                        <p style={estilos.aviso}>
                            Modo de consulta: no tienes permiso para mover casos.
                        </p>
                    )}
                </div>

                <button
                    style={estilos.boton}
                    onClick={cargarCasos}
                >
                    Actualizar
                </button>
            </div>

            {cargando && <p>Cargando casos...</p>}

            {error && (
                <p style={estilos.error}>{error}</p>
            )}

            {!cargando && !error && (
                <DragDropContext onDragEnd={cambiarEstado}>
                    <div style={estilos.tablero}>
                        {estados.map((estado) => {
                            const casosColumna = casos.filter(
                                (caso) => caso.estado === estado
                            );

                            return (
                                <Droppable
                                    droppableId={estado}
                                    key={estado}
                                    isDropDisabled={!puedeMover}
                                >
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                            style={{
                                                ...estilos.columna,
                                                background: snapshot.isDraggingOver
                                                    ? "#e8eef8"
                                                    : "#f1f3f5"
                                            }}
                                        >
                                            <h2 style={estilos.tituloColumna}>
                                                {estado}

                                                <span style={estilos.contador}>
                                                    {casosColumna.length}
                                                </span>
                                            </h2>

                                            {casosColumna.map((caso, indice) => (
                                                <Draggable
                                                    draggableId={caso.folio}
                                                    index={indice}
                                                    key={caso.folio}
                                                    isDragDisabled={!puedeMover}
                                                >
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            style={{
                                                                ...estilos.tarjeta,
                                                                ...provided.draggableProps.style,
                                                                cursor: puedeMover
                                                                    ? "grab"
                                                                    : "default",
                                                                boxShadow: snapshot.isDragging
                                                                    ? "0 5px 15px #0003"
                                                                    : "0 2px 5px #0001"
                                                            }}
                                                        >
                                                            <strong>
                                                                {caso.folio}
                                                            </strong>

                                                            <p>
                                                                <b>Obra original:</b>
                                                                <br />
                                                                {caso.folioObraOriginal}
                                                            </p>

                                                            <p>
                                                                <b>Obra sospechosa:</b>
                                                                <br />
                                                                {caso.folioObraSospechosa}
                                                            </p>

                                                            <p>
                                                                <b>Similitud:</b>{" "}
                                                                {caso.porcentajeSimilitud}%
                                                            </p>

                                                            <p style={estilos.tiempo}>
                                                                Tiempo en estado:{" "}
                                                                {tiempoTranscurrido(
                                                                    caso.fechaCambioEstado ||
                                                                    caso.fechaReporte
                                                                )}
                                                            </p>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}

                                            {provided.placeholder}

                                            {casosColumna.length === 0 && (
                                                <p style={estilos.vacio}>
                                                    No hay casos en esta columna.
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </Droppable>
                            );
                        })}
                    </div>
                </DragDropContext>
            )}
        </div>
    );
}

const estilos = {
    contenedor: {
        padding: "25px",
        width: "100%",
        boxSizing: "border-box"
    },
    encabezado: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "25px"
    },
    titulo: {
        margin: 0,
        fontSize: "26px",
        color: "#1f2937"
    },
    subtitulo: {
        color: "#64748b",
        marginTop: "6px"
    },
    rol: {
        color: "#334155",
        marginTop: "10px"
    },
    aviso: {
        color: "#b45309",
        fontSize: "14px"
    },
    boton: {
        padding: "10px 18px",
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer"
    },
    tablero: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(230px, 1fr))",
        gap: "18px",
        alignItems: "start",
        overflowX: "auto"
    },
    columna: {
        minHeight: "350px",
        padding: "15px",
        borderRadius: "10px"
    },
    tituloColumna: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "17px",
        color: "#334155",
        marginTop: 0,
        marginBottom: "15px"
    },
    contador: {
        background: "#dbeafe",
        padding: "4px 10px",
        borderRadius: "20px",
        fontSize: "14px"
    },
    tarjeta: {
        background: "white",
        padding: "15px",
        marginBottom: "12px",
        borderRadius: "8px",
        border: "1px solid #e2e8f0",
        color: "#334155"
    },
    tiempo: {
        fontSize: "14px",
        color: "#64748b",
        borderTop: "1px solid #e2e8f0",
        paddingTop: "10px"
    },
    vacio: {
        color: "#94a3b8",
        fontSize: "14px",
        textAlign: "center",
        padding: "20px 5px"
    },
    error: {
        color: "#dc2626",
        padding: "10px"
    }
};

export default Casos;


