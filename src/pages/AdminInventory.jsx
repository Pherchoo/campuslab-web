import { useState } from "react";
import { useAdmin } from "../context/AdminState";
import { matchesSearch } from "../utils/admin";
import { statuses } from "../utils/domain";
import { Alert, Loading } from "../components/Feedback";
import AdminEditor from "../components/AdminEditor";
import Icon from "../components/Icon";
export default function AdminInventory({ equipment = false }) {
  const data = useAdmin(),
    [search, setSearch] = useState(""),
    [lab, setLab] = useState("all"),
    [editing, setEditing] = useState(false),
    [message, setMessage] = useState("");
  if (data.loading) return <Loading text="Consultando el inventario…" />;
  const rows = (equipment ? data.equipment : data.computers).filter(
    (item) =>
      (lab === "all" || item.laboratorio === lab) &&
      matchesSearch(
        item,
        search,
        equipment
          ? ["tipo", "numeroSerie", "laboratorio"]
          : ["numeroInventario", "especificaciones", "laboratorio"],
      ),
  );
  return (
    <>
      <header className="page-header">
        <div>
          <h1>{equipment ? "Equipo periférico" : "Computadoras"}</h1>
          <p>
            {equipment
              ? "Registra y consulta los periféricos de los laboratorios."
              : "Administra el inventario de estaciones de trabajo."}
          </p>
        </div>
        <button
          className="btn primary"
          onClick={() => {
            setMessage("");
            setEditing(true);
          }}
        >
          {equipment ? "Registrar periférico" : "Registrar computadora"}
        </button>
      </header>
      <Alert>{data.error}</Alert>
      <Alert success>{message}</Alert>
      <div className="admin-toolbar">
        <input
          className="search"
          aria-label="Buscar en el inventario"
          placeholder={
            equipment
              ? "Buscar tipo o número de serie…"
              : "Buscar inventario o especificaciones…"
          }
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
                <th>{equipment ? "Equipo" : "Inventario"}</th>
                <th>Laboratorio</th>
                <th>{equipment ? "Serie" : "Especificaciones"}</th>
                {!equipment && <th>Periféricos incluidos</th>}
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td data-label={equipment ? "Equipo" : "Inventario"}>
                    {equipment ? item.tipo : item.numeroInventario}
                  </td>
                  <td data-label="Laboratorio">{item.laboratorio}</td>
                  <td data-label={equipment ? "Serie" : "Especificaciones"}>
                    {equipment ? item.numeroSerie : item.especificaciones}
                  </td>
                  {!equipment && (
                    <td data-label="Periféricos">
                      {item.perifericosIncluidos?.join(", ") ||
                        "Sin periféricos"}
                    </td>
                  )}
                  <td data-label="Estado">
                    <span className="badge">
                      {statuses[item.estatus] ||
                        { EN_USO: "En uso", BAJA: "Baja" }[item.estatus] ||
                        item.estatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="admin-empty muted">
            {data.error
              ? "No fue posible cargar el inventario."
              : "No hay equipos que coincidan con los filtros."}
          </p>
        )}
      </section>
      <p className="admin-count">
        {rows.length} {equipment ? "periféricos" : "computadoras"} en esta
        vista.
      </p>
      {editing && (
        <AdminEditor
          kind={equipment ? "equipment" : "computer"}
          onClose={() => setEditing(false)}
          onSuccess={setMessage}
        />
      )}
    </>
  );
}
