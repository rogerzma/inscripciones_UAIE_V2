import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { api } from "../services/api";
import { IconUsuario } from "../components/Icons";
import type { ContextoTutor } from "../hooks/useContextoTutor";
import type { Tutor } from "../types";
import { usuarioPortal } from "../utils/texto";
import PortalShell, { type ItemMenu } from "./PortalShell";
import "./TutorPortal.css";

const menu: ItemMenu[] = [{ to: "/tutor/alumnos", label: "Mis alumnos", Icon: IconUsuario }];

export default function TutorLayout() {
  // Ruta protegida: sin sesión de tutor regresa al login, antes de pedir cualquier dato
  if (api.obtenerSesion()?.rol !== "tutor") return <Navigate to="/" replace />;
  return <ContenidoTutor />;
}

function ContenidoTutor() {
  const [tutor, setTutor] = useState<Tutor | null>(null);

  useEffect(() => {
    let activo = true;
    api
      .obtenerTutor()
      .then((t) => {
        if (activo) setTutor(t);
      })
      // Sin estos datos solo falta el nombre en el encabezado; cada página carga lo suyo
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, []);

  const usuario = tutor ? usuarioPortal(tutor.nombre, tutor.apellidos, "Tutor") : null;
  const contexto: ContextoTutor = { tutor };

  return (
    <PortalShell etiquetaMenu="PORTAL DEL TUTOR" menu={menu} inicio="/tutor/alumnos" usuario={usuario}>
      <Outlet context={contexto} />
    </PortalShell>
  );
}
