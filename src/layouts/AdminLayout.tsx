import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="shell">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span>BlueBank</span>
          </div>

          <nav className="nav">
            <button
              className="btn btn-danger"
              onClick={() => { logout(); nav("/login"); }}
            >
              Salir
            </button>
          </nav>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}