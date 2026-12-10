import { X, Minus, Plus, Trash2, MessageCircle, ShoppingCart } from 'lucide-react';

// Número de la tienda con código de país (se configura en VITE_WHATSAPP)
const WHATSAPP = (import.meta.env.VITE_WHATSAPP || '').replace(/\D/g, '');

const bs = (monto) => `Bs. ${Number(monto.toFixed(2))}`;

const enlacePedido = (items, total) => {
  const lineas = items.map(({ producto, cantidad }) => {
    const marca = producto.marca ? ` (${producto.marca})` : '';
    return `• ${cantidad} x ${producto.nombre}${marca} - ${bs(producto.precioVenta * cantidad)}`;
  });
  const mensaje = ['Hola Rosestore 🎀 Quiero hacer este pedido:', '', ...lineas, '', `Total: ${bs(total)}`].join('\n');
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
};

// Botón flotante + panel con el pedido del cliente
const Carrito = ({ items, abierto, onAbrir, onCerrar, onCambiar, onVaciar }) => {
  const unidades = items.reduce((suma, i) => suma + i.cantidad, 0);
  const total = items.reduce((suma, i) => suma + i.producto.precioVenta * i.cantidad, 0);

  if (!abierto) {
    if (unidades === 0) return null;
    return (
      <button
        onClick={onAbrir}
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:w-80 z-30 kitty-button flex items-center justify-between py-3 px-5 shadow-xl"
      >
        <span className="flex items-center gap-2">
          <ShoppingCart size={20} /> Ver carrito ({unidades})
        </span>
        <span>{bs(total)}</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex justify-end" onClick={onCerrar}>
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-pink-100">
          <h2 className="text-xl font-bold text-kitty-pink flex items-center gap-2">
            <ShoppingCart size={22} /> Mi pedido
          </h2>
          <button onClick={onCerrar} aria-label="Cerrar carrito" className="p-2 rounded-full hover:bg-pink-50 text-gray-500">
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && <p className="text-center text-gray-500 py-12">Tu carrito está vacío. 🎀</p>}
          {items.map(({ producto, cantidad }) => (
            <div key={producto._id} className="border border-pink-100 rounded-xl p-3">
              <div className="flex justify-between gap-3">
                <p className="font-bold text-slate-800 leading-tight">{producto.nombre}</p>
                <button
                  onClick={() => onCambiar(producto._id, 0)}
                  aria-label={`Quitar ${producto.nombre}`}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onCambiar(producto._id, cantidad - 1)}
                    aria-label="Restar uno"
                    className="p-1.5 rounded-full bg-pink-50 text-kitty-pink hover:bg-pink-100"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-bold w-6 text-center">{cantidad}</span>
                  <button
                    onClick={() => onCambiar(producto._id, cantidad + 1)}
                    disabled={cantidad >= producto.stock}
                    aria-label="Sumar uno"
                    className="p-1.5 rounded-full bg-pink-50 text-kitty-pink hover:bg-pink-100 disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <p className="font-bold text-kitty-pink">{bs(producto.precioVenta * cantidad)}</p>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-pink-100 space-y-3">
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-kitty-pink">{bs(total)}</span>
            </div>
            {WHATSAPP && (
              <a
                href={enlacePedido(items, total)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-full transition-colors"
              >
                <MessageCircle size={20} /> Enviar pedido por WhatsApp
              </a>
            )}
            <button onClick={onVaciar} className="w-full text-sm text-gray-400 hover:text-red-500">
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Carrito;
