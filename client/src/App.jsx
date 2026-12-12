import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Painel from './pages/Painel.jsx';
import Clientes from './pages/Clientes.jsx';
import './styles.css';

// As páginas entram aqui nos próximos commits
function EmBreve({ titulo }) {
  return <h1>{titulo}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Painel />} />
          <Route path="/atendimentos" element={<EmBreve titulo="Atendimentos" />} />
          <Route path="/clientes" element={<Clientes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
