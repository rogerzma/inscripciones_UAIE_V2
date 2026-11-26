import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api, USE_MOCK } from "../services/api";
import { usePortalAlumno } from "../hooks/usePortalAlumno";
import { IconDocumento, IconLibro, IconSalir, IconUsuario } from "../components/Icons";
import "./AlumnoPortal.css";

const menu = [
  { to: "/alumno/materias", label: "Materias", Icon: IconLibro },
  { to: "/alumno/inscripcion", label: "Mi inscripción", Icon: IconDocumento },
  { to: "/alumno/perfil", label: "Mi perfil", Icon: IconUsuario },
];

export default function AlumnoLayout() {
  const navigate = useNavigate();
  const sesion = api.obtenerSesion();
  const portal = usePortalAlumno();

  // Ruta protegida: sin sesión de alumno, regresa al login
  if (!sesion || sesion.rol !== "alumno") return <Navigate to="/" replace />;

  const { alumno, cargando, error } = portal;
  const iniciales = alumno ? `${alumno.nombre[0]}${alumno.apellidos[0]}`.toUpperCase() : "";

  function cerrarSesion() {
    api.cerrarSesion();
    navigate("/", { replace: true });
  }

  return (
    <div className="portal">
      <header className="portal-header">
        <a className="portal-brand" href="/alumno/materias">
          <img src="/images/logo_uaz.png" alt="UAZ" />
          <span className="portal-brand__divider" aria-hidden="true" />
          <img src="/images/logo_uaie.png" alt="UAIE" />
          <span className="portal-brand__text">Plataforma de inscripciones</span>
        </a>

        {alumno && (
          <div className="portal-user">
            <span className="portal-user__avatar" aria-hidden="true">
              {iniciales}
            </span>
            <span className="portal-user__info">
              <strong>
                {alumno.nombre} {alumno.apellidos.split(" ")[0]}
              </strong>
              <span>Alumno</span>
            </span>
          </div>
        )}
      </header>

      <aside className="portal-sidebar">
        <p className="portal-sidebar__label">PORTAL DEL ALUMNO</p>
        <nav aria-label="Menú del alumno">
          <ul>
            {menu.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink to={to} className="portal-nav__link">
                  <Icon />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="portal-nav__link portal-logout" onClick={cerrarSesion}>
          <IconSalir />
          Cerrar sesión
        </button>
      </aside>

      <main className="portal-main" id="contenido">
        {cargando && (
          <div className="portal-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            Cargando tu información…
          </div>
        )}
        {error && <div className="banner banner--danger">{error}</div>}
        {!cargando && !error && <Outlet context={portal} />}

        <footer className="portal-footer">
          <span>
            <strong>UAIE</strong> · Sistema de inscripciones
          </span>
          {USE_MOCK && <span className="tag tag--warning">Datos de ejemplo</span>}
        </footer>
      </main>
    </div>
  );
}
