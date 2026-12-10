import { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Search, MessageCircle } from 'lucide-react';
import { CardSkeleton } from '../components/Skeleton.jsx';
import Logo from '../images/Logo.png';

const INTERVALO_ACTUALIZACION = 30000; // 30 segundos

// Número de la tienda con código de país (se configura en VITE_WHATSAPP)
const WHATSAPP = (import.meta.env.VITE_WHATSAPP || '').replace(/D/g, '');

const enlacePedido = (p) => {
  const marca = p.marca ? ` (${p.marca})` : '';
  const mensaje = `Hola Rosestore 🎀 Quiero pedir: ${p.nombre}${marca} - Bs. ${p.precioVenta}`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
};

const urlImagen = (imagen) =>
  imagen.startsWith('http') ? imagen : `${import.meta.env.VITE_API_URL}${imagen}`;

// Página pública: la ven los clientes sin iniciar sesión
const CatalogoPage = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/catalogo`);
        setProductos(res.data);
        setError(false);
      } catch (err) {
        console.error('Error al cargar el catálogo:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    // Se refresca solo y también cuando el cliente vuelve a la pestaña
    const alVolver = () => {
      if (document.visibilityState === 'visible') cargar();
    };

    cargar();
    const intervalo = setInterval(alVolver, INTERVALO_ACTUALIZACION);
    document.addEventListener('visibilitychange', alVolver);

    return () => {
      clearInterval(intervalo);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, []);

  const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria).filter(Boolean))];
  const texto = busqueda.trim().toLowerCase();

  const visibles = productos
    .filter((p) => categoria === 'Todas' || p.categoria === categoria)
    .filter((p) => `${p.nombre} ${p.marca || ''} ${p.categoria || ''}`.toLowerCase().includes(texto))
    .sort((a, b) => (b.stock > 0) - (a.stock > 0)); // Los agotados al final

  return (
    <div className="min-h-screen bg-kitty-cream">
      <header className="bg-white shadow-sm border-b border-pink-100 px-4 py-6 flex flex-col items-center gap-2">
        <img src={Logo} alt="Rosestore" className="w-20 h-20 object-contain" />
        <h1 className="text-3xl font-extrabold text-kitty-pink uppercase tracking-wide">Rosestore</h1>
        <p className="text-gray-500 text-sm">Catálogo de productos 🎀</p>
      </header>

      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        <div className="kitty-card p-4 mb-4 flex items-center gap-3">
          <Search className="text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, marca o categoría..."
            className="flex-1 outline-none text-slate-700 bg-transparent"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {categorias.map((c) => (
            <button
              key={c}
              onClick={() => setCategoria(c)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold border transition-colors ${
                categoria === c
                  ? 'bg-kitty-pink text-white border-kitty-pink'
                  : 'bg-white text-slate-600 border-pink-100 hover:bg-pink-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {error && (
          <div className="text-center text-red-500 bg-red-50 rounded-xl p-3 mb-6 text-sm font-medium">
            No pudimos actualizar el catálogo. Reintentaremos en unos segundos.
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {loading
            ? Array(10).fill(0).map((_, i) => <CardSkeleton key={i} />)
            : visibles.map((p) => (
                <div key={p._id} className="kitty-card flex flex-col">
                  <div className="bg-pink-50 aspect-square flex items-center justify-center overflow-hidden">
                    {p.imagen ? (
                      <img
                        src={urlImagen(p.imagen)}
                        alt={p.nombre}
                        loading="lazy"
                        className={`w-full h-full object-cover ${p.stock > 0 ? '' : 'grayscale opacity-60'}`}
                      />
                    ) : (
                      <Package size={48} className="text-pink-200" />
                    )}
                  </div>
                  <div className="p-3 sm:p-4 flex-1 flex flex-col gap-1">
                    <span className="text-xs font-bold text-kitty-rose">{p.categoria}</span>
                    <h2 className="font-bold text-slate-800 leading-tight">{p.nombre}</h2>
                    {p.marca && <p className="text-sm text-gray-500">{p.marca}</p>}
                    {p.descripcion && <p className="text-xs text-gray-400 line-clamp-2">{p.descripcion}</p>}
                    <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-kitty-pink text-lg">Bs. {p.precioVenta}</p>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded-full ${
                          p.stock > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {p.stock > 0 ? `Disponibles: ${p.stock}` : 'Agotado'}
                      </span>
                    </div>
                    {WHATSAPP && p.stock > 0 && (
                      <a
                        href={enlacePedido(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold py-2 rounded-full transition-colors"
                      >
                        <MessageCircle size={16} /> Pedir por WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))}
        </div>

        {!loading && !error && visibles.length === 0 && (
          <div className="text-center py-12 text-gray-500">No encontramos productos. 🎀</div>
        )}
      </div>
    </div>
  );
};

export default CatalogoPage;
