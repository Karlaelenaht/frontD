import { useEffect, useMemo, useState } from "react";
import { listUsers, totalBalance, userTransactions } from "../../api/admin";
import type { UserRow } from "../../api/admin";
import type { Transaction } from "../../api/account";

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState<number>(0);

  const [selectedCurp, setSelectedCurp] = useState<string>("");
  const [txs, setTxs] = useState<Transaction[]>([]);

  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const refresh = async () => {
    const [u, t] = await Promise.all([listUsers(), totalBalance()]);
    setUsers(u);
    setTotal(t.total);
  };

  useEffect(() => {
    setLoading(true);
    refresh()
      .catch(() => setErr("No se pudo cargar admin"))
      .finally(() => setLoading(false));
  }, []);

  const loadUserTx = async (curp: string) => {
    setErr(null);
    setSelectedCurp(curp);
    setLoadingLogs(true);
    try {
      const data = await userTransactions(curp);
      setTxs(data);
    } catch {
      setErr("No se pudieron cargar los logs del usuario");
      setTxs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const totalPretty = useMemo(() => {
    try {
      return new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 }).format(total);
    } catch {
      return String(total);
    }
  }, [total]);

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Panel de administración</h1>
          <p className="p">Monitoreo de usuarios, balances y movimientos.</p>
        </div>
        <span className="badge">BlueBank Admin</span>
      </div>

      {err && <div className="alert">{err}</div>}

      {/* Resumen / Total */}
      <div className="grid-2">
        <div className="card card-pad">
          <div className="h2">Total en el sistema</div>
          <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 0.2 }}>{totalPretty}</div>
          <p className="p" style={{ marginTop: 4 }}>
            Suma de balances de todos los usuarios.
          </p>
        </div>

        <div className="card card-pad">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <div className="h2">Estado</div>
              <p className="p">
                {loading ? "Cargando información..." : "Listo para consultar logs."}
              </p>
              <p className="p" style={{ marginTop: 6 }}>
                Usuarios cargados: <strong style={{ color: "rgba(255,255,255,.92)" }}>{users.length}</strong>
              </p>
            </div>

            <button
              className="btn"
              onClick={async () => {
                setErr(null);
                setLoading(true);
                try {
                  await refresh();
                  // Si hay usuario seleccionado, refrescamos logs también (opcional pero útil)
                  if (selectedCurp) await loadUserTx(selectedCurp);
                } catch {
                  setErr("No se pudo refrescar admin");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              title="Refrescar datos"
            >
              {loading ? "Refrescando..." : "Refrescar"}
            </button>
          </div>
        </div>
      </div>

      {/* Usuarios */}
      <div className="card card-pad">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="h2">Usuarios</div>
            <p className="p">Selecciona un usuario para ver su historial.</p>
          </div>
          <span className="badge">{users.length} usuarios</span>
        </div>

        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="table">
            <thead>
              <tr>
                <th>CURP</th>
                <th>Nombre</th>
                <th>Balance</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: "rgba(255,255,255,.65)", padding: 14 }}>
                    {loading ? "Cargando usuarios..." : "No hay usuarios para mostrar."}
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelected = u.curp === selectedCurp;
                  return (
                    <tr key={u.curp}>
                      <td style={{ fontWeight: isSelected ? 800 : 600 }}>{u.curp}</td>
                      <td>{u.name ?? "-"}</td>
                      <td>{u.balance}</td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className={`btn ${isSelected ? "btn-primary" : ""}`}
                          onClick={() => loadUserTx(u.curp)}
                          disabled={loadingLogs && isSelected}
                          title="Ver logs del usuario"
                        >
                          {loadingLogs && isSelected ? "Cargando..." : "Ver logs"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logs */}
      <div className="card card-pad">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="h2">Logs {selectedCurp ? `de ${selectedCurp}` : ""}</div>
            <p className="p">Transacciones con timestamp y detalles.</p>
          </div>
          <span className="badge">{selectedCurp ? `${txs.length} movimientos` : "Sin usuario"}</span>
        </div>

        <div style={{ marginTop: 12 }}>
          {!selectedCurp ? (
            <div className="p">Selecciona un usuario para ver sus transacciones.</div>
          ) : loadingLogs ? (
            <div className="p">Cargando logs...</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Tipo</th>
                    <th>Monto</th>
                    <th>Contraparte</th>
                  </tr>
                </thead>
                <tbody>
                  {txs.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ color: "rgba(255,255,255,.65)", padding: 14 }}>
                        No hay transacciones para este usuario.
                      </td>
                    </tr>
                  ) : (
                    txs.map((t) => (
                      <tr key={t.id}>
                        <td>{t.timestamp}</td>
                        <td>{t.type}</td>
                        <td>{t.amount}</td>
                        <td>{t.counterparty ?? "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Aquí agregar un panel de gráficas usando /admin/transactions */}
    </div>
  );
}
