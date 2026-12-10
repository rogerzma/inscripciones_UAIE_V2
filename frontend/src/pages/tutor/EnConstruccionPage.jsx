import { Link, useParams } from "react-router-dom";
import { IconReloj } from "../../components/Icons";

// Temporal: aquí irán "Revisar horario" y "Validar comprobante"
export default function EnConstruccionPage({ titulo }) {
  const { matricula } = useParams();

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
          <Link to={-1} className="btn btn--outline">
            Regresar a la lista
          </Link>
        </div>
      </section>
    </div>
  );
}
