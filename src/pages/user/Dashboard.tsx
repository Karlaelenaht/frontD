import { useEffect, useMemo, useState } from "react";
import { getBalance, getMyTransactions, deposit, withdraw, transfer } from "../../api/account";
import type { Transaction } from "../../api/account";

export default function UserDashboard() {
  const [balance, setBalance] = useState<number>(0);
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [dep, setDep] = useState("");
  const [wd, setWd] = useState("");
  const [toCurp, setToCurp] = useState("");
  const [tr, setTr] = useState("");

  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    const b = await getBalance();
    const t = await getMyTransactions();
    setBalance(b.balance);
    setTxs(t);
  };

  useEffect(() => {
    refresh().catch(() => setErr("No se pudo cargar información"));
  }, []);

  const canDeposit = useMemo(() => Number(dep) > 0, [dep]);
  const canWithdraw = useMemo(() => Number(wd) > 0, [wd]);
  const canTransfer = useMemo(() => toCurp.trim().length > 0 && Number(tr) > 0, [toCurp, tr]);

  const balancePretty = useMemo(() => {
    try {
      return new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 }).format(balance);
    } catch {
      return String(balance);
    }
  }, [balance]);

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Cuenta</h1>
          <p className="p">Operaciones rápidas y registro de movimientos.</p>
        </div>
        <span className="badge">BlueBank</span>
      </div>

      {err && <div className="alert">{err}</div>}

      {/* Saldo */}
      <div className="card card-pad">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="h2">Saldo disponible</div>
            <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 0.2 }}>{balancePretty}</div>
            <p className="p" style={{ marginTop: 4 }}>
              Actualiza al completar una operación.
            </p>
          </div>

          <button
            className="btn"
            onClick={async () => {
              setErr(null);
              setLoading(true);
              try {
                await refresh();
              } catch {
                setErr("No se pudo refrescar");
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

      {/* Operaciones */}
      <div className="grid-3">
        {/* Depósito */}
        <form
          className="card card-pad"
          onSubmit={async (e) => {
            e.preventDefault();
            setErr(null);
            if (!canDeposit) return;

            setLoading(true);
            try {
              await deposit(Number(dep));
              setDep("");
              await refresh();
            } catch {
              setErr("Depósito falló");
            } finally {
              setLoading(false);
            }
          }}
        >
          <div className="h2">Depósito</div>
          <p className="p">Agrega saldo a tu cuenta.</p>

          <div className="stack" style={{ marginTop: 12 }}>
            <input
              className="input"
              value={dep}
              onChange={(e) => setDep(e.target.value)}
              placeholder="Monto"
              inputMode="decimal"
            />
            <button className="btn btn-primary" disabled={!canDeposit || loading}>
              {loading ? "Procesando..." : "Depositar"}
            </button>
          </div>
        </form>

        {/* Retiro */}
        <form
          className="card card-pad"
          onSubmit={async (e) => {
            e.preventDefault();
            setErr(null);
            if (!canWithdraw) return;

            setLoading(true);
            try {
              await withdraw(Number(wd));
              setWd("");
              await refresh();
            } catch {
              setErr("Retiro falló");
            } finally {
              setLoading(false);
            }
          }}
        >
          <div className="h2">Retiro</div>
          <p className="p">Retira saldo disponible.</p>

          <div className="stack" style={{ marginTop: 12 }}>
            <input
              className="input"
              value={wd}
              onChange={(e) => setWd(e.target.value)}
              placeholder="Monto"
              inputMode="decimal"
            />
            <button className="btn btn-primary" disabled={!canWithdraw || loading}>
              {loading ? "Procesando..." : "Retirar"}
            </button>
          </div>
        </form>

        {/* Transferencia */}
        <form
          className="card card-pad"
          onSubmit={async (e) => {
            e.preventDefault();
            setErr(null);
            if (!canTransfer) return;

            setLoading(true);
            try {
              await transfer(toCurp, Number(tr));
              setToCurp("");
              setTr("");
              await refresh();
            } catch {
              setErr("Transferencia falló");
            } finally {
              setLoading(false);
            }
          }}
        >
          <div className="h2">Transferencia</div>
          <p className="p">Envía saldo a otra cuenta.</p>

          <div className="stack" style={{ marginTop: 12 }}>
            <input
              className="input"
              value={toCurp}
              onChange={(e) => setToCurp(e.target.value)}
              placeholder="CURP destino"
              autoCapitalize="characters"
            />
            <input
              className="input"
              value={tr}
              onChange={(e) => setTr(e.target.value)}
              placeholder="Monto"
              inputMode="decimal"
            />
            <button className="btn btn-primary" disabled={!canTransfer || loading}>
              {loading ? "Procesando..." : "Transferir"}
            </button>
          </div>
        </form>
      </div>

      {/* Tabla de transacciones */}
      <div className="card card-pad">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="h2">Mis transacciones</div>
            <p className="p">Historial con timestamp y detalles.</p>
          </div>
          <span className="badge">{txs.length} movimientos</span>
        </div>

        <div className="table-wrap" style={{ marginTop: 12 }}>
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
                    Aún no hay transacciones.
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
      </div>
    </div>
  );
}
