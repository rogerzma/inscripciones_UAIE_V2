import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/login/LoginPage";
import AlumnoLayout from "./layouts/AlumnoLayout";
import MateriasPage from "./pages/alumno/MateriasPage";
import PerfilPage from "./pages/alumno/PerfilPage";
import InscripcionPage from "./pages/alumno/InscripcionPage";
import TutorLayout from "./layouts/TutorLayout";
import AlumnosTutorPage from "./pages/tutor/AlumnosTutorPage";
import EnConstruccionPage from "./pages/tutor/EnConstruccionPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      <Route path="/alumno" element={<AlumnoLayout />}>
        <Route index element={<Navigate to="materias" replace />} />
        <Route path="materias" element={<MateriasPage />} />
        <Route path="perfil" element={<PerfilPage />} />
        <Route path="inscripcion" element={<InscripcionPage />} />
      </Route>

      <Route path="/tutor" element={<TutorLayout />}>
        <Route index element={<Navigate to="alumnos" replace />} />
        <Route path="alumnos" element={<AlumnosTutorPage />} />
        <Route path="alumnos/:matricula/horario" element={<EnConstruccionPage titulo="Revisar horario" />} />
        <Route path="alumnos/:matricula/comprobante" element={<EnConstruccionPage titulo="Validar comprobante" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
