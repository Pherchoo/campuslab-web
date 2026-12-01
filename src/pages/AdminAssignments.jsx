import { useState } from "react";
import { useAdmin } from "../context/AdminState";
import { matchesSearch } from "../utils/admin";
import { dateTime } from "../utils/domain";
import { Alert, Loading } from "../components/Feedback";
import AssignmentModal from "../components/AssignmentModal";
import Icon from "../components/Icon";
export default function AdminAssignments() {
  const data = useAdmin(),
    [search, setSearch] = useState(""),
    [lab, setLab] = useState("all"),
    [selected, setSelected] = useState(null),
    [message, setMessage] = useState("");
  if (data.loading) return <Loading text="Consultando las asignaciones…" />;
  const rows = data.assignments.filter(
    (a) =>
      (lab === "all" || a.laboratorio === lab) &&
      matchesSearch(a, search, ["pc", "usuario", "matricula", "materia"]),
  );
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Monitor de asignaciones</h1>
          <p>
            Consulta las estaciones en uso y libera equipos cuando sea
            necesario.
          </p>
        </div>
        <span className="badge blue">
          {data.assignments.length} sesiones activas
        </span>
      </header>
      <Alert>{data.error}</Alert>
      <Alert success>{message}</Alert>
      <p className="admin-autorefresh">
        Actualización automática cada 30 segundos. También puedes actualizar
        manualmente.
      </p>
      <div className="admin-toolbar">
        <input
          className="search"
          aria-label="Buscar asignaciones"
          placeholder="Buscar PC, usuario o materia…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="btn"
          aria-label="Filtrar por laboratorio"
          value={lab}
          onChange={(e) => setLab(e.target.value)}
        >
          <option value="all">Todos los laboratorios</option>
          {data.labs.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button
          className="btn"
          onClick={data.refresh}
          disabled={data.refreshing}
        >
          <Icon name="refresh" />
          {data.refreshing ? "Actualizando…" : "Actualizar"}
        </button>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Estación</th>
                <th>Usuario</th>
                <th>Materia</th>
                <th>Horario</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.assignmentId}>
                  <td data-label="Estación">
                    {a.pc}
                    <small>{a.laboratorio}</small>
                  </td>
                  <td data-label="Usuario">
                    {a.usuario}
                    <small>{a.matricula}</small>
                  </td>
                  <td data-label="Materia">
                    {a.materia}
                    <small>{a.horasUso} h</small>
                  </td>
                  <td data-label="Horario">
                    Inicio: {dateTime(a.inicio)}
                    <small>Fin estimado: {dateTime(a.finEstimado)}</small>
                  </td>
                  <td className="actions" data-label="Acción">
                    <button
                      className="btn"
                      onClick={() => {
                        setMessage("");
                        setSelected(a);
                      }}
                    >
                      Liberar equipo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <div className="admin-empty">
            <h2>No hay sesiones activas</h2>
            <p className="muted">
              {search || lab !== "all"
                ? "Prueba con otro filtro."
                : "Las asignaciones aparecerán aquí cuando se ocupe una estación."}
            </p>
          </div>
        )}
      </section>
      {selected && (
        <AssignmentModal
          assignment={selected}
          forced
          onClose={() => setSelected(null)}
          onSuccess={() => {
            setMessage("El equipo se liberó correctamente.");
            void data.refresh();
          }}
        />
      )}
    </>
  );
}
