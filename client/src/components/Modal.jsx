import { useEffect, useRef } from 'react';
import Icone from './Icone.jsx';

// Janela sobreposta com <dialog> nativo: prende o foco do teclado,
// fecha com ESC e clicando fora. Mesmas props de antes.
export default function Modal({ titulo, aoFechar, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialogo = ref.current;
    dialogo.showModal();
    return () => dialogo.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="titulo-modal"
      onCancel={(e) => {
        e.preventDefault(); // o React controla quando fechar
        aoFechar();
      }}
      onClick={(e) => e.target === ref.current && aoFechar()}
    >
      <div className="modal-topo">
        <h2 id="titulo-modal">{titulo}</h2>
        <button type="button" className="botao-icone" onClick={aoFechar} aria-label="Fechar">
          <Icone nome="fechar" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
