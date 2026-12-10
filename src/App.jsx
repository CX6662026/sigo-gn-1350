
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Expedientes from "./pages/Expedientes";
import Permisos from "./pages/Permisos";
import Operativos from "./pages/Operativos";
import ComparadorSimilitud from "./pages/ComparadorSimilitud";
import RutaProtegida from "./components/RutaProtegida";
import Obras from "./pages/Obras";
import Casos from "./pages/Casos";
import Notificaciones from "./pages/Notificaciones";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route
                    path="/dashboard"
                    element={
                        <RutaProtegida>
                            <Dashboard />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/expedientes"
                    element={
                        <RutaProtegida>
                            <Expedientes />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/obras"
                    element={
                        <RutaProtegida>
                            <Obras />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/casos"
                    element={
                        <RutaProtegida>
                            <Casos />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/notificaciones"
                    element={
                        <RutaProtegida>
                            <Notificaciones />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/permisos"
                    element={
                        <RutaProtegida>
                            <Permisos />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/operativos"
                    element={
                        <RutaProtegida>
                            <Operativos />
                        </RutaProtegida>
                    }
                />

                <Route
                    path="/comparador/:folio"
                    element={
                        <RutaProtegida>
                            <ComparadorSimilitud />
                        </RutaProtegida>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

