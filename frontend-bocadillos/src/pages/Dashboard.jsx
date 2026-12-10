import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiRoot } from '../services/api';
import './Dashboard.css';

const INVENTORY_STORAGE_KEY = 'bocadillos-inventory';

function leerInventarioLocal() {
  try {
    const inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
    return Array.isArray(inventory) ? inventory : [];
  } catch {
    return [];
  }
}

function numeroDe(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

function normalizarEstado(estado) {
  return String(estado ?? '').trim().toLowerCase();
}

function obtenerFechaLote(lote) {
  const fecha = Date.parse(lote.fecha ?? '');
  return Number.isNaN(fecha) ? 0 : fecha;
}

export default function Dashboard() {
  const [inventario, setInventario] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const errores = [];
    const cargarLista = async (peticion, etiqueta, fallback = []) => {
      try {
        const response = await peticion;
        return Array.isArray(response.data) ? response.data : [];
      } catch (requestError) {
        console.error(`Error al cargar ${etiqueta}:`, requestError);
        errores.push(etiqueta);
        return fallback;
      }
    };

    const cargarDashboard = async () => {
      try {
        const [inventarioData, pedidosData, lotesData, proveedoresData] = await Promise.all([
          cargarLista(api.get('/inventario'), 'inventario', leerInventarioLocal()),
          cargarLista(api.get('/pedidos'), 'pedidos'),
          cargarLista(apiRoot.get('/produccion'), 'producción'),
          cargarLista(api.get('/proveedores'), 'proveedores'),
        ]);

        if (mounted) {
          setInventario(inventarioData);
          setPedidos(pedidosData);
          setLotes(lotesData);
          setProveedores(proveedoresData);
          setError(errores.length ? `No se pudieron cargar: ${errores.join(', ')}.` : '');
        }
      } catch (requestError) {
        console.error('Error al cargar el Dashboard:', requestError);
        if (mounted) setError('No se pudieron cargar los datos del Dashboard.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    cargarDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const totalInventario = inventario.reduce(
    (total, item) => total + numeroDe(item.cantidad ?? item.stock),
    0,
  );
  const pedidosPendientes = pedidos.filter((pedido) =>
    !['entregado', 'cancelado'].includes(normalizarEstado(pedido.estado)),
  ).length;
  const lotesActivos = lotes.filter((lote) =>
    !['completado', 'finalizado', 'terminado'].includes(normalizarEstado(lote.estado)),
  ).length;
  const lotesRecientes = [...lotes]
    .sort((a, b) => obtenerFechaLote(b) - obtenerFechaLote(a)
      || numeroDe(b.idProduccion) - numeroDe(a.idProduccion))
    .slice(0, 4);
  const alertasStock = inventario.filter((item) =>
    numeroDe(item.cantidad ?? item.stock) <= numeroDe(item.stockMinimo ?? 30),
  );

  const metrics = [
    {
      title: 'Inventario',
      value: totalInventario.toLocaleString('es-CO'),
      description: 'Unidades en Stock',
      path: '/inventario',
      icon: 'inventory_2',
      tone: 'green',
    },
    {
      title: 'Pedidos',
      value: String(pedidosPendientes),
      description: 'Pendientes de Despacho',
      path: '/pedidos',
      icon: 'orders',
      tone: 'red',
    },
    {
      title: 'Producción',
      value: String(lotesActivos),
      description: 'Lotes Activos',
      path: '/produccion',
      icon: 'precision_manufacturing',
      tone: 'green',
    },
    {
      title: 'Proveedores',
      value: String(proveedores.length),
      description: 'Registrados',
      path: '/proveedores',
      icon: 'local_shipping',
      tone: 'green',
    },
  ];

  const today = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="app-container">
      
      {/* MENÚ LATERAL */}
      <aside className="sidebar">
        <div className="brand-logo">
          <img
            src="/img/logo3.jfif"
            alt="Logo Bocadillos Factory"
            className="logo-img"
          />
        </div>
        
        <nav className="menu">
          <Link to="/dashboard" className="menu-item active">
            <span className="material-symbols-outlined">home</span>Inicio
          </Link>
          <Link to="/inventario" className="menu-item">
            <span className="material-symbols-outlined">inventory_2</span> Inventario
          </Link>
          <Link to="/productos" className="menu-item">
            <span className="material-symbols-outlined">inventory_2</span> Productos
          </Link>
          <Link to="/produccion" className="menu-item">
            <span className="material-symbols-outlined">precision_manufacturing</span> Producción
          </Link>
          <Link to="/pedidos" className="menu-item">
            <span className="material-symbols-outlined">orders</span> Pedidos
          </Link>
          <Link to="/proveedores" className="menu-item">
            <span className="material-symbols-outlined">local_shipping</span> Proveedores
          </Link>
          <Link to="/reportes" className="menu-item">
            <span className="material-symbols-outlined">bar_chart</span> Reportes
          </Link>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="menu-item logout">
            <span className="material-symbols-outlined">logout</span> Cerrar sesión
          </Link>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="main-content">
        
        {/* ENCABEZADO SUPERIOR */}
        <header className="top-header">
          <div className="header-left">
            <span className="material-symbols-outlined menu-toggle">menu</span>
            <h1>SISTEMA DE GESTIÓN INTEGRAL</h1>
          </div>
          <div className="header-right">
            <span className="user-role">
              <span className="material-symbols-outlined">account_circle</span> Administrador
            </span>
          </div>
        </header>

        {/* SECCIÓN VARIABLE: DASHBOARD INICIO */}
        <section className="content-body dashboard-content">
          
          {/* BARRA DE BIENVENIDA Y FECHA */}
          <div className="dashboard-welcome-bar">
            <h2 className="welcome-text">Bienvenido Administrador</h2>
              <span className="dashboard-date">
              <span className="material-symbols-outlined">calendar_month</span> {today}
            </span>
          </div>
          {error && <p role="status">{error}</p>}

          <div className="dashboard-grid">
            {metrics.map((metric) => (
              <Link
                key={metric.title}
                to={metric.path}
                className="dashboard-kpi"
                aria-label={`${metric.title}: ${loading ? 'Cargando' : metric.value} ${metric.description}`}
              >
                <span className={`material-symbols-outlined dashboard-kpi-icon ${metric.tone}`} aria-hidden="true">
                  {metric.icon}
                </span>
                <span className="dashboard-kpi-info">
                  <span className="dashboard-kpi-title">{metric.title}</span>
                  <span className="dashboard-kpi-value">{loading ? '...' : metric.value}</span>
                  <span className="dashboard-kpi-description">{metric.description}</span>
                </span>
                <span className="material-symbols-outlined dashboard-kpi-arrow" aria-hidden="true">arrow_forward</span>
              </Link>
            ))}
          </div>

          <div className="dashboard-activity-grid">
            <section className="dashboard-panel" aria-labelledby="batches-title">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-panel-eyebrow">OPERACIÓN</span>
                  <h2 id="batches-title">Últimos lotes de producción</h2>
                </div>
                <Link to="/produccion" className="dashboard-panel-link">
                  Ver producción <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </Link>
              </div>
              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th scope="col">Código de lote</th>
                      <th scope="col">Producto</th>
                      <th scope="col">Cantidad</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="4">Cargando lotes...</td></tr>
                    ) : lotesRecientes.length > 0 ? lotesRecientes.map((lote, index) => {
                      const estado = lote.estado ?? 'Sin estado';
                      const estadoCompleto = ['completado', 'finalizado', 'terminado'].includes(normalizarEstado(estado));
                      return (
                        <tr key={lote.idProduccion ?? lote.codigoLote ?? index}>
                          <td className="dashboard-batch-code">{lote.codigoLote ?? '—'}</td>
                          <td>{lote.producto?.nombre ?? '—'}</td>
                          <td>{numeroDe(lote.cantidad).toLocaleString('es-CO')} unidades</td>
                          <td>
                            <span className={`dashboard-status ${estadoCompleto ? 'complete' : 'running'}`}>
                              <span aria-hidden="true" />{estado}
                            </span>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan="4">No hay lotes de producción registrados.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="dashboard-panel dashboard-alerts" aria-labelledby="alerts-title">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-panel-eyebrow">ABASTECIMIENTO</span>
                  <h2 id="alerts-title">Alertas de stock bajo</h2>
                </div>
                <span className="dashboard-alert-count">
                  {loading ? '...' : `${alertasStock.length} ${alertasStock.length === 1 ? 'alerta' : 'alertas'}`}
                </span>
              </div>
              <ul className="dashboard-alert-list">
                {loading ? (
                  <li className="dashboard-alert-item">Cargando alertas...</li>
                ) : alertasStock.length > 0 ? alertasStock.map((item, index) => {
                  const unidad = item.unidad || 'Unidad';
                  const stockMinimo = numeroDe(item.stockMinimo ?? 30);
                  return (
                    <li className="dashboard-alert-item" key={item.codigo ?? item.id ?? item.producto ?? index}>
                      <span className="material-symbols-outlined dashboard-alert-icon" aria-hidden="true">inventory_2</span>
                      <span className="dashboard-alert-info">
                        <span className="dashboard-alert-name">{item.producto ?? item.nombre ?? 'Producto'}</span>
                        <span className="dashboard-alert-minimum">Mínimo: {stockMinimo.toLocaleString('es-CO')} {unidad}</span>
                      </span>
                      <span className="dashboard-alert-amount">{numeroDe(item.cantidad ?? item.stock).toLocaleString('es-CO')} {unidad}</span>
                    </li>
                  );
                }) : (
                  <li className="dashboard-alert-item">No hay alertas de stock activas.</li>
                )}
              </ul>
              <Link to="/inventario" className="dashboard-stock-link">
                Revisar inventario <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </Link>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}