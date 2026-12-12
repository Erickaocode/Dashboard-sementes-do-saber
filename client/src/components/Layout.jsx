import { NavLink, Outlet } from 'react-router-dom';

// Folhinha da marca, desenhada em SVG
function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#4f8a5b" />
      <path d="M16 25V14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 16c0-4 3-7 8-7 0 4-3 7-8 7Z" fill="#e6f0e4" />
      <path d="M16 19c0-3-2.5-5.5-6.5-5.5 0 3 2.5 5.5 6.5 5.5Z" fill="#f6ebdd" />
    </svg>
  );
}

export default function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="marca">
          <Logo />
          <div>
            <strong>Sementes do Saber</strong>
            <span>Painel de atendimentos</span>
          </div>
        </div>

        <nav className="menu">
          <NavLink to="/" end>Painel</NavLink>
          <NavLink to="/atendimentos">Atendimentos</NavLink>
          <NavLink to="/clientes">Clientes</NavLink>
        </nav>
      </aside>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  );
}
