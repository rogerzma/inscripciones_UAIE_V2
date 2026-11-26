import {Navigate, Route, Routes} from "react-router-dom";
import LoginPage from "./pages/login/LoginPage";
import AlumnoLayout from "./layouts/AlumnoLayout";
import MateriasPage from "./pages/alumno/MateriasPage";
import PerfilPage from "./pages/alumno/PerfilPage";
import InscripcionPage from "./pages/alumno/InscripcionPage";

export default function App() {
  return(
    <Routes>
      <Route path = "/" element={<LoginPage />} />
      <Route path = "/alumno" element={<AlumnoLayout />}>
        <Route path = "materias" element={<MateriasPage />} />
        <Route path = "perfil" element={<PerfilPage />} />
        <Route path = "inscripcion" element={<InscripcionPage />} />
      </Route>

      <Route path = "*" element={<Navigate to="/" />} />
    </Routes>
  );
}