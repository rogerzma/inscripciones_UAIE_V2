import { Navigate, Outlet } from "react-router-dom";
import { api } from "../services/api";
import { usePortalAlumno } from "../hooks/usePortalAlumno";
import { IconDocumento, IconLibro, IconUsuario } from "../components/Icons";
import PortalShell, { type ItemMenu, type UsuarioPortal } from "./PortalShell";

const menu: ItemMenu[] = [
  { to: "/alumno/materias", label: "Materias", Icon: IconLibro },
  { to: "/alumno/inscripcion", label: "Mi inscripción", Icon: IconDocumento },
  { to: "/alumno/perfil", label: "Mi perfil", Icon: IconUsuario },
];

export default function AlumnoLayout() {
  const sesion = api.obtenerSesion();
  const portal = usePortalAlumno();

  // Ruta protegida: sin sesión de alumno, regresa al login
  if (!sesion || sesion.rol !== "alumno") return <Navigate to="/" replace />;

  const { alumno, cargando, error } = portal;
  const usuario: UsuarioPortal | null = alumno
    ? {
        nombre: `${alumno.nombre} ${alumno.apellidos.split(" ")[0]}`,
        iniciales: `${alumno.nombre[0]}${alumno.apellidos[0]}`.toUpperCase(),
        rol: "Alumno",
      }
    : null;

  return (
    <PortalShell etiquetaMenu="PORTAL DEL ALUMNO" menu={menu} inicio="/alumno/materias" usuario={usuario}>
      {cargando && (
        <div className="portal-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Cargando tu información…
        </div>
      )}
      {error && <div className="banner banner--danger">{error}</div>}
      {!cargando && !error && <Outlet context={portal} />}
    </PortalShell>
  );
}
