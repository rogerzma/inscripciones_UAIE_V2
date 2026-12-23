import { Navigate, Outlet } from "react-router-dom";
import { api } from "../services/api";
import { usePortalAlumno } from "../hooks/usePortalAlumno";
import type { ContextoAlumno } from "../hooks/useContextoAlumno";
import { IconDocumento, IconLibro, IconUsuario } from "../components/Icons";
import { usuarioPortal } from "../utils/texto";
import PortalShell, { type ItemMenu } from "./PortalShell";

const menu: ItemMenu[] = [
  { to: "/alumno/materias", label: "Materias", Icon: IconLibro },
  { to: "/alumno/inscripcion", label: "Mi inscripción", Icon: IconDocumento },
  { to: "/alumno/perfil", label: "Mi perfil", Icon: IconUsuario },
];

export default function AlumnoLayout() {
  // Ruta protegida: sin sesión de alumno regresa al login, antes de pedir cualquier dato
  if (api.obtenerSesion()?.rol !== "alumno") return <Navigate to="/" replace />;
  return <ContenidoAlumno />;
}

function ContenidoAlumno() {
  const portal = usePortalAlumno();
  const { alumno, periodo, inscripcion, cargando, error } = portal;
  const usuario = alumno ? usuarioPortal(alumno.nombre, alumno.apellidos, "Alumno") : null;

  // Las páginas solo se muestran cuando ya están todos los datos
  const contexto: ContextoAlumno | null =
    alumno && periodo && inscripcion ? { ...portal, alumno, periodo, inscripcion } : null;

  return (
    <PortalShell etiquetaMenu="PORTAL DEL ALUMNO" menu={menu} inicio="/alumno/materias" usuario={usuario}>
      {cargando && (
        <div className="portal-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Cargando tu información…
        </div>
      )}
      {error && <div className="banner banner--danger">{error}</div>}
      {!cargando && !error && contexto && <Outlet context={contexto} />}
    </PortalShell>
  );
}
