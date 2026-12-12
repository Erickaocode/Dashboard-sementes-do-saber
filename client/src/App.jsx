import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Painel from './pages/Painel.jsx';
import Clientes from './pages/Clientes.jsx';
import Atendimentos from './pages/Atendimentos.jsx';
import './styles.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Painel />} />
          <Route path="/atendimentos" element={<Atendimentos />} />
          <Route path="/clientes" element={<Clientes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
