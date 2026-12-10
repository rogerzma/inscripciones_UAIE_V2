import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../services/api";
import { IconUsuario } from "../components/Icons";
import PortalShell from "./PortalShell";
import "./TutorPortal.css";

const menu = [{ to: "/tutor/alumnos", label: "Mis alumnos", Icon: IconUsuario }];

export default function TutorLayout() {
  const sesion = api.obtenerSesion();
  const [tutor, setTutor] = useState(null);
  const esTutor = sesion?.rol === "tutor";

  useEffect(() => {
    if (!esTutor) return;
    let activo = true;
    api.obtenerTutor().then((t) => activo && setTutor(t)).catch(() => {});
    return () => {
      activo = false;
    };
  }, [esTutor]);

  // Ruta protegida: sin sesión de tutor, regresa al login
  if (!esTutor) return <Navigate to="/" replace />;

  const usuario = tutor && {
    nombre: `${tutor.nombre} ${tutor.apellidos.split(" ")[0]}`,
    iniciales: `${tutor.nombre[0]}${tutor.apellidos[0]}`.toUpperCase(),
    rol: "Tutor",
  };

  return (
    <PortalShell etiquetaMenu="PORTAL DEL TUTOR" menu={menu} inicio="/tutor/alumnos" usuario={usuario}>
      <Outlet context={{ tutor }} />
    </PortalShell>
  );
}
