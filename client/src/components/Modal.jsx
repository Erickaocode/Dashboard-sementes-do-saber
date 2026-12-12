import { useEffect } from 'react';

// Janela sobreposta. Fecha com ESC ou clicando fora.
export default function Modal({ titulo, aoFechar, children }) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aoFechar]);

  return (
    <div className="modal-fundo" onClick={aoFechar}>
      <div className="modal cartao" role="dialog" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <div className="cabecalho-cartao">
          <h3>{titulo}</h3>
          <button className="botao secundario" onClick={aoFechar} aria-label="Fechar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
