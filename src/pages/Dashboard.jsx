
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function Dashboard() {
    const navigate = useNavigate();

    const usuarioGuardado = localStorage.getItem("sigoUsuario");
    const usuario = usuarioGuardado
        ? JSON.parse(usuarioGuardado)
        : null;

    const rol = usuario?.rol;

    const esCreador = rol === "Creador";
    const esModerador = rol === "Moderador";
    const esAdministrador = rol === "Administrador";

    function cerrarSesion() {
        localStorage.removeItem("sigoUsuario");
        localStorage.removeItem("sigoRol");
        navigate("/");
    }

    return (
        <Layout>
            <section className="dashboard-card">
                <h2>
                    Bienvenido, {usuario ? usuario.nombre : "Usuario"}
                </h2>

                <p>Has iniciado sesión correctamente en SIGO-GN.</p>

                <p>
                    <strong>Usuario:</strong>{" "}
                    {usuario ? usuario.usuario : ""}
                </p>

                <p>
                    <strong>Rol:</strong> {rol || "Sin rol"}
                </p>

                <hr />

                <h3>Módulos disponibles</h3>

                {(esCreador || esModerador || esAdministrador) && (
                    <button onClick={() => navigate("/obras")}>
                        Módulo de Obras
                    </button>
                )}

                {(esModerador || esAdministrador) && (
                    <>
                        <button onClick={() => navigate("/casos")}>
                            Módulo de Casos de Plagio
                        </button>

                        <button onClick={() => navigate("/expedientes")}>
                            Módulo de Expedientes
                        </button>

                        <button onClick={() => navigate("/operativos")}>
                            Módulo de Operativos
                        </button>
                    </>
                )}

                <hr />

                <h3>Notificaciones</h3>

                <button onClick={() => navigate("/notificaciones")}>
                    Abrir Centro de Notificaciones
                </button>

                <button onClick={cerrarSesion}>
                    Cerrar sesión
                </button>
            </section>
        </Layout>
    );
}

export default Dashboard;

