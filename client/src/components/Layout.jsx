import { NavLink, Outlet } from 'react-router-dom';
import Icone from './Icone.jsx';

export default function Layout() {
  return (
    <div className="shell">
      <aside className="trilho">
        <NavLink to="/" className="marca" aria-label="Sementes do Saber, ir para o painel">
          {/* Logo oficial, copiado do site (client/public/logo.svg) */}
          <img src="/logo.svg" width="40" height="40" alt="" />
          <span className="marca-texto">
            <strong>Sementes do Saber</strong>
            <span>Atendimento</span>
          </span>
        </NavLink>

        <nav className="menu" aria-label="Seções do painel">
          <NavLink to="/" end>
            <Icone nome="painel" />
            Painel
          </NavLink>
          <NavLink to="/atendimentos">
            <Icone nome="conversa" />
            Atendimentos
          </NavLink>
          <NavLink to="/clientes">
            <Icone nome="pessoas" />
            Clientes
          </NavLink>
        </nav>

        <p className="trilho-rodape">Cultivando aprendizagens, colhendo conquistas</p>
      </aside>

      <main className="area">
        <Outlet />
      </main>
    </div>
  );
}
