
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

const API = "https://sigo-gn-server-1350.onrender.com";

function Obras() {
    const navigate = useNavigate();

    const [obras, setObras] = useState([]);
    const [folio, setFolio] = useState("");
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const usuarioGuardado = localStorage.getItem("sigoUsuario");
    const usuario = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;

    async function cargarObras() {
        try {
            const respuesta = await fetch(`${API}/obras`);

            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar las obras");
            }

            const datos = await respuesta.json();
            setObras(datos);
        } catch (error) {
            setMensaje(error.message);
        }
    }

    useEffect(() => {
    let activo = true;

    async function iniciarCarga() {
        try {
            const respuesta = await fetch(`${API}/obras`);

            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar las obras");
            }

            const datos = await respuesta.json();

            if (activo) {
                setObras(datos);
            }
        } catch (error) {
            if (activo) {
                setMensaje(error.message);
            }
        }
    }

    iniciarCarga();

    return () => {
        activo = false;
    };
}, []);

    async function registrarObra(e) {
        e.preventDefault();
        setMensaje("");

        if (!usuario?.usuario) {
            setMensaje("No se encontró el usuario de la sesión. Inicia sesión nuevamente.");
            return;
        }

        setCargando(true);

        try {
            const respuesta = await fetch(`${API}/obras`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-usuario": usuario.usuario
                },
                body: JSON.stringify({
                    folio,
                    titulo,
                    descripcion,
                    creadorUsuario: usuario.usuario
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.mensaje || "No se pudo registrar la obra"
                );
            }

            setMensaje(
                `Obra registrada correctamente. Propietario: ${datos.obra.creadorUsuario}`
            );

            setFolio("");
            setTitulo("");
            setDescripcion("");

            await cargarObras();
        } catch (error) {
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    }

    return (
        <Layout>
            <section className="dashboard-card">
                <h2>Gestión de obras</h2>

                <p>
                    Registra obras y consulta su porcentaje de similitud
                    con otros trabajos.
                </p>

                <p>
                    <strong>Usuario:</strong>{" "}
                    {usuario?.nombre || "Usuario"}
                </p>

                <button onClick={() => navigate("/dashboard")}>
                    Volver al panel
                </button>

                <h3>Registrar nueva obra</h3>

                <form onSubmit={registrarObra}>
                    <div>
                        <label>Folio:</label>
                        <input
                            type="text"
                            value={folio}
                            onChange={(e) => setFolio(e.target.value)}
                            placeholder="Ej. CX6662026-003"
                            required
                        />
                    </div>

                    <div>
                        <label>Título:</label>
                        <input
                            type="text"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            placeholder="Título de la obra"
                            required
                        />
                    </div>

                    <div>
                        <label>Descripción:</label>
                        <textarea
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                            placeholder="Describe el contenido de la obra"
                            rows="4"
                            required
                        />
                    </div>

                    <button type="submit" disabled={cargando}>
                        {cargando ? "Registrando..." : "Registrar obra"}
                    </button>
                </form>

                {mensaje && <p>{mensaje}</p>}

                <hr />

                <h3>Obras registradas</h3>

                {obras.length === 0 ? (
                    <p>No hay obras registradas.</p>
                ) : (
                    obras.map((obra) => (
                        <div
                            key={obra.folio}
                            style={{
                                border: "1px solid #ccc",
                                borderRadius: "8px",
                                padding: "15px",
                                marginBottom: "12px"
                            }}
                        >
                            <h4>{obra.titulo}</h4>

                            <p>
                                <strong>Folio:</strong> {obra.folio}
                            </p>

                            <p>
                                <strong>Propietario:</strong>{" "}
                                {obra.creadorUsuario || "Sin propietario"}
                            </p>

                            <p>{obra.descripcion}</p>

                            <button
                                onClick={() =>
                                    navigate(
                                        `/comparador/${encodeURIComponent(obra.folio)}`
                                    )
                                }
                            >
                                Comparar similitud
                            </button>
                        </div>
                    ))
                )}
            </section>
        </Layout>
    );
}

export default Obras;

