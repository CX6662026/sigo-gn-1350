
import { useEffect, useState } from "react";
import Layout from "../components/Layout";

function Notificaciones() {
    const [notificaciones, setNotificaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState("");

    const usuarioGuardado = localStorage.getItem("sigoUsuario");
    const usuario = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;

    async function cargarNotificaciones() {
        if (!usuario?.usuario) {
            setMensaje("No se encontró el usuario de la sesión.");
            setCargando(false);
            return;
        }

        try {
            const respuesta = await fetch(
                "https://sigo-gn-server-1350.onrender.com/notificaciones",
                {
                    headers: {
                        "x-usuario": usuario.usuario
                    }
                }
            );

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar las notificaciones.");
            }

            const datos = await respuesta.json();
            setNotificaciones(datos);
            setMensaje("");
        } catch {
            setMensaje("Error al cargar las notificaciones. Verifica que el backend esté activo.");
        } finally {
            setCargando(false);
        }
    }

    async function marcarComoLeida(id) {
        try {
            const respuesta = await fetch(
                `https://sigo-gn-server-1350.onrender.com/notificaciones/${id}/leida`,
                {
                    method: "PATCH",
                    headers: {
                        "x-usuario": usuario.usuario
                    }
                }
            );

            if (!respuesta.ok) {
                throw new Error("No se pudo actualizar la notificación.");
            }

            await cargarNotificaciones();
        } catch  {
            setMensaje("No fue posible marcar la notificación como leída.");
        }
    }

    
useEffect(() => {
    let activo = true;

    async function obtenerNotificaciones() {
        if (!usuario?.usuario) {
            if (activo) {
                setMensaje("No se encontró el usuario de la sesión.");
                setCargando(false);
            }
            return;
        }

        try {
            const respuesta = await fetch(
                "https://sigo-gn-server-1350.onrender.com/notificaciones",
                {
                    headers: {
                        "x-usuario": usuario.usuario
                    }
                }
            );

            if (!respuesta.ok) {
                throw new Error("Error al consultar notificaciones.");
            }

            const datos = await respuesta.json();

            if (activo) {
                setNotificaciones(datos);
                setMensaje("");
            }
        } catch  {
            if (activo) {
                setMensaje("Error al cargar las notificaciones. Verifica que el backend esté activo.");
            }
        } finally {
            if (activo) {
                setCargando(false);
            }
        }
    }

    obtenerNotificaciones();

    const intervalo = setInterval(obtenerNotificaciones, 10000);

    return () => {
        activo = false;
        clearInterval(intervalo);
    };
}, []);


    const noLeidas = notificaciones.filter(
        (notificacion) => !notificacion.leida
    ).length;

    return (
        <Layout>
            <section className="dashboard-card">
                <h2>Centro de Notificaciones</h2>

                <p>
                    Usuario: {usuario?.nombre || "Usuario"}
                </p>

                <p>
                    Notificaciones sin leer: <strong>{noLeidas}</strong>
                </p>

                <button onClick={cargarNotificaciones}>
                    Actualizar notificaciones
                </button>

                {mensaje && <p>{mensaje}</p>}

                {cargando ? (
                    <p>Cargando notificaciones...</p>
                ) : notificaciones.length === 0 ? (
                    <p>No tienes notificaciones por el momento.</p>
                ) : (
                    <div>
                        {notificaciones.map((notificacion) => (
                            <article
                                key={notificacion.id}
                                style={{
                                    border: "1px solid #ccc",
                                    borderRadius: "8px",
                                    padding: "15px",
                                    marginTop: "12px",
                                    backgroundColor: notificacion.leida
                                        ? "#f1f1f1"
                                        : "#e8f2ff"
                                }}
                            >
                                <h3>{notificacion.tipo}</h3>

                                <p>{notificacion.mensaje}</p>

                                {notificacion.folioCaso && (
                                    <p>
                                        <strong>Folio del caso:</strong>{" "}
                                        {notificacion.folioCaso}
                                    </p>
                                )}

                                <p>
                                    <strong>Fecha:</strong>{" "}
                                    {new Date(
                                        notificacion.fechaCreacion
                                    ).toLocaleString("es-MX")}
                                </p>

                                <p>
                                    <strong>Estado:</strong>{" "}
                                    {notificacion.leida
                                        ? "Leída"
                                        : "Sin leer"}
                                </p>

                                {!notificacion.leida && (
                                    <button
                                        onClick={() =>
                                            marcarComoLeida(notificacion.id)
                                        }
                                    >
                                        Marcar como leída
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </Layout>
    );
}

export default Notificaciones;

