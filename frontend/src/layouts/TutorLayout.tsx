import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../services/api";
import { IconUsuario } from "../components/Icons";
import PortalShell, { type ItemMenu, type UsuarioPortal } from "./PortalShell";
import type { ContextoTutor } from "../hooks/useContextoTutor";
import type { Tutor } from "../types";
import "./TutorPortal.css";

const menu: ItemMenu[] = [{ to: "/tutor/alumnos", label: "Mis alumnos", Icon: IconUsuario }];

export default function TutorLayout() {
  const sesion = api.obtenerSesion();
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const esTutor = sesion?.rol === "tutor";

  useEffect(() => {
    if (!esTutor) return;
    let activo = true;
    api
      .obtenerTutor()
      .then((t) => {
        if (activo) setTutor(t);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [esTutor]);

  // Ruta protegida: sin sesión de tutor, regresa al login
  if (!esTutor) return <Navigate to="/" replace />;

  const usuario: UsuarioPortal | null = tutor
    ? {
        nombre: `${tutor.nombre} ${tutor.apellidos.split(" ")[0]}`,
        iniciales: `${tutor.nombre[0]}${tutor.apellidos[0]}`.toUpperCase(),
        rol: "Tutor",
      }
    : null;

  const contexto: ContextoTutor = { tutor };

  return (
    <PortalShell etiquetaMenu="PORTAL DEL TUTOR" menu={menu} inicio="/tutor/alumnos" usuario={usuario}>
      <Outlet context={contexto} />
    </PortalShell>
  );
}
