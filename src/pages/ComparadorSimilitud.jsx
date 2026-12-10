
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";

const API = "https://sigo-gn-server-1350.onrender.com";

function ComparadorSimilitud() {
    const { folio } = useParams();
    const navigate = useNavigate();

    const [obra, setObra] = useState(null);
    const [similares, setSimilares] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    async function buscarSimilitudes() {
        setCargando(true);
        setError("");

        try {
            const respuestaObra = await fetch(
                `${API}/obras/${encodeURIComponent(folio)}`
            );

            if (!respuestaObra.ok) {
                throw new Error("No se pudo consultar la obra original");
            }

            const datosObra = await respuestaObra.json();
            setObra(datosObra);

            const respuestaSimilares = await fetch(
                `${API}/obras/${encodeURIComponent(folio)}/similares`
            );

            if (!respuestaSimilares.ok) {
                throw new Error("No se pudieron obtener las obras similares");
            }

            const datosSimilares = await respuestaSimilares.json();
            setSimilares(datosSimilares);

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    async function reportarPlagio(item) {
        try {
            const respuestaCasos = await fetch(`${API}/casos`);

            if (!respuestaCasos.ok) {
                throw new Error("No se pudieron consultar los casos existentes");
            }

            const casos = await respuestaCasos.json();

            const casoExistente = casos.find(
                (caso) =>
                    caso.folioObraOriginal === folio &&
                    caso.folioObraSospechosa === item.folio
            );

            if (casoExistente) {
                alert(
                    `Esta comparación ya fue reportada con el folio ${casoExistente.folio}.`
                );
                navigate("/casos");
                return;
            }

            const numeros = casos
                .map((caso) => {
                    const coincidencia = caso.folio.match(
                        /^CASO-1350-(\d{3})$/
                    );

                    return coincidencia ? Number(coincidencia[1]) : 0;
                });

            const siguienteNumero = Math.max(0, ...numeros) + 1;
            const nuevoFolio = `CASO-1350-${String(siguienteNumero).padStart(3, "0")}`;

            const respuesta = await fetch(`${API}/casos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    folio: nuevoFolio,
                    folioObraOriginal: folio,
                    folioObraSospechosa: item.folio,
                    porcentajeSimilitud: item.similitud
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.mensaje || "No se pudo registrar el caso."
                );
            }

            alert(`Caso ${nuevoFolio} reportado correctamente.`);
            navigate("/casos");

        } catch (err) {
            alert(err.message || "Error al conectar con el servidor.");
        }
    }

    function obtenerColor(porcentaje) {
        if (porcentaje < 40) return "#198754";
        if (porcentaje <= 70) return "#d69e00";
        return "#dc3545";
    }

    function obtenerNivel(porcentaje) {
        if (porcentaje < 40) return "Riesgo bajo de similitud";
        if (porcentaje <= 70) return "Similitud moderada";
        return "Similitud alta - Requiere revisión";
    }

    return (
        <Layout>
            <section className="dashboard-card">

                <h2>Comparador de similitud entre obras</h2>

                <p>
                    Consulta el porcentaje de similitud entre una obra
                    original y otras obras registradas.
                </p>

                <button onClick={() => navigate("/obras")}>
                    Volver a obras
                </button>

                <button
                    onClick={buscarSimilitudes}
                    disabled={cargando}
                >
                    {cargando ? "Comparando..." : "Comparar obras"}
                </button>

                {error && (
                    <p style={{ color: "#dc3545" }}>
                        {error}
                    </p>
                )}

                {obra && (
                    <div style={{
                        marginTop: "25px",
                        padding: "20px",
                        background: "#f8f9fa",
                        border: "1px solid #ccc",
                        borderRadius: "10px"
                    }}>
                        <h3>Obra original</h3>

                        <p>
                            <strong>Folio:</strong> {obra.folio}
                        </p>

                        <p>
                            <strong>Título:</strong> {obra.titulo}
                        </p>

                        <p>
                            <strong>Descripción:</strong> {obra.descripcion}
                        </p>
                    </div>
                )}

                {similares.length > 0 && (
                    <div style={{ marginTop: "25px" }}>

                        <h3>Obras similares encontradas</h3>

                        {similares.map((item) => (
                            <div
                                key={item.folio}
                                style={{
                                    background: "#fff",
                                    border: `1px solid ${obtenerColor(item.similitud)}`,
                                    borderLeft: `6px solid ${obtenerColor(item.similitud)}`,
                                    borderRadius: "10px",
                                    padding: "20px",
                                    marginBottom: "16px",
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
                                }}
                            >
                                <h4>{item.titulo}</h4>

                                <p>
                                    <strong>Folio:</strong> {item.folio}
                                </p>

                                <p>{item.descripcion}</p>

                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "8px"
                                }}>
                                    <strong>Nivel de similitud</strong>

                                    <strong style={{
                                        color: obtenerColor(item.similitud),
                                        fontSize: "20px"
                                    }}>
                                        {item.similitud}%
                                    </strong>
                                </div>

                                <div style={{
                                    background: "#e5e5e5",
                                    height: "14px",
                                    borderRadius: "10px",
                                    overflow: "hidden"
                                }}>
                                    <div style={{
                                        width: `${item.similitud}%`,
                                        height: "100%",
                                        background: obtenerColor(item.similitud),
                                        borderRadius: "10px",
                                        transition: "width 0.5s ease"
                                    }} />
                                </div>

                                <p style={{
                                    color: obtenerColor(item.similitud),
                                    fontWeight: "bold",
                                    marginTop: "10px"
                                }}>
                                    {obtenerNivel(item.similitud)}
                                </p>

                                {item.similitud > 70 && (
                                    <button
                                        onClick={() => reportarPlagio(item)}
                                    >
                                        Reportar como plagio
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {obra && similares.length === 0 && (
                    <p>
                        No se encontraron otras obras para comparar.
                    </p>
                )}

            </section>
        </Layout>
    );
}

export default ComparadorSimilitud;

