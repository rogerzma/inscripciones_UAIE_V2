import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { IconReloj } from "../../components/Icons";

interface EnConstruccionPageProps {
  titulo: string;
}

// Temporal: aquí irán "Revisar horario" y "Validar comprobante"
export default function EnConstruccionPage({ titulo }: EnConstruccionPageProps) {
  const { matricula } = useParams<{ matricula: string }>();
  const navigate = useNavigate();
  // Si se abrió con un enlace directo no hay a dónde regresar dentro de la app
  const hayHistorial = useLocation().key !== "default";
  const regresar = () => (hayHistorial ? navigate(-1) : navigate("/tutor/alumnos"));

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/tutor/alumnos">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{titulo}</span>
      </nav>

      <div className="page-heading">
        <h1>{titulo}</h1>
        <p>Alumno con matrícula {matricula}.</p>
      </div>

      <section className="card">
        <div className="empty-state">
          <span className="empty-state__icon">
            <IconReloj width={28} height={28} />
          </span>
          <h3>Esta sección está en construcción</h3>
          <p>Muy pronto podrás hacer esta revisión desde aquí.</p>
          <button type="button" className="btn btn--outline" onClick={regresar}>
            Regresar a la lista
          </button>
        </div>
      </section>
    </div>
  );
}
