import React, { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../services/api';

export default function Pedidos() {
  const [listaPedidos, setListaPedidos] = useState([]);
  const [listaProductos, setListaProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [pedidoEditando, setPedidoEditando] = useState(null);
  const [formDatos, setFormDatos] = useState({
    cliente: '',
    producto: '',
    fecha: '',
    total: '',
    estado: 'Pendiente',
  });

  const cargarPedidos = async () => {
    try {
      const response = await api.get('/pedidos');
      setListaPedidos(Array.isArray(response.data) ? response.data : []);
      setError('');
    } catch (requestError) {
      console.error('Error al cargar pedidos:', requestError);
      setError('No se pudo cargar la lista de pedidos.');
    } finally {
      setCargando(false);
    }
  };

  const cargarProductos = async () => {
    try {
      const response = await api.get('/productos');
      setListaProductos(Array.isArray(response.data) ? response.data : []);
    } catch (requestError) {
      console.error('No se pudieron cargar productos sugeridos:', requestError);
    }
  };

  useEffect(() => {
    cargarPedidos();
    cargarProductos();
  }, []);

  const abrirCrear = () => {
    setPedidoEditando(null);
    setFormDatos({ cliente: '', producto: '', fecha: '', total: '', estado: 'Pendiente' });
    setMostrarModal(true);
  };

  const abrirEditar = (item) => {
    setPedidoEditando(item);
    setFormDatos({
      cliente: item.cliente ?? '',
      producto: item.producto ?? '',
      fecha: item.fecha ?? '',
      total: String(item.total ?? ''),
      estado: item.estado ?? 'Pendiente',
    });
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setPedidoEditando(null);
  };

  const guardarPedido = async (event) => {
    event.preventDefault();
    const idKey = pedidoEditando?.id ?? pedidoEditando?.idPedido;
    const valorTotal = formDatos.total;
    const datosPedido = {
      cliente: formDatos.cliente.trim(),
      producto: (formDatos.producto ?? '').trim(),
      fecha: formDatos.fecha,
      total: Number(String(valorTotal).replace(/\D/g, '')),
      estado: formDatos.estado,
    };

    try {
      if (pedidoEditando && idKey) {
        await api.put(`/pedidos/${idKey}`, datosPedido);
      } else {
        await api.post('/pedidos', datosPedido);
      }
      cerrarModal();
      await cargarPedidos();
    } catch (requestError) {
      console.error('Error al guardar pedido:', requestError);
      window.alert(requestError.response?.data || 'No se pudo guardar el pedido.');
    }
  };

  const eliminarPedido = async (item) => {
    const idKey = item.id ?? item.idPedido;
    if (!window.confirm(`¿Seguro que deseas eliminar el pedido de ${item.cliente}?`)) return;
    try {
      await api.delete(`/pedidos/${idKey}`);
      await cargarPedidos();
    } catch (requestError) {
      console.error('Error al eliminar pedido:', requestError);
      window.alert(requestError.response?.data || 'No se pudo eliminar el pedido.');
    }
  };

  const obtenerEstadoClass = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'entregado': return 'status-finished';
      case 'enviado': return 'status-in-progress';
      case 'cancelado': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const consulta = busqueda.toLowerCase();
  const pedidosConCodigo = listaPedidos.map((pedido, index) => ({
    ...pedido,
    codigoVisual: String(index + 1).padStart(3, '0'),
  }));
  const pedidosFiltrados = pedidosConCodigo.filter((pedido) => {
    return [
      pedido.id,
      pedido.idPedido,
      pedido.codigoVisual,
      pedido.cliente,
      pedido.producto,
      pedido.estado,
      pedido.fecha,
      pedido.total,
    ].some((val) => String(val ?? '').toLowerCase().includes(consulta));
  });

  return (
    <AppShell activePath="/pedidos">
      <section className="content-body">
        <div className="page-title-zone">
          <div className="title-icon">
            <span className="material-symbols-outlined size-xl">shopping_cart</span>
          </div>
          <div>
            <h2>Gestión de Pedidos</h2>
            <p className="subtitle">Administra las ventas y pedidos de clientes</p>
          </div>
        </div>

        <div className="action-bar">
          <div className="crud-buttons">
            <button type="button" className="btn btn-success" onClick={abrirCrear}>
              <span className="material-symbols-outlined">add</span> Nuevo Pedido
            </button>
          </div>
          <div className="search-box">
            <span className="material-symbols-outlined search-icon">search</span>
            <input
              type="text"
              placeholder="Buscar pedido..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID Pedido</th>
                <th>Cliente</th>
                <th>Producto / Pedido</th>
                <th>Fecha</th>
                <th>Total ($)</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Cargando pedidos...</td></tr>
              ) : error ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>{error}</td></tr>
              ) : pedidosFiltrados.length > 0 ? (
                pedidosFiltrados.map((pedido) => {
                  const idKey = pedido.id ?? pedido.idPedido;
                  return (
                    <tr key={idKey}>
                      <td>{pedido.codigoVisual}</td>
                      <td>{pedido.cliente}</td>
                      <td>{pedido.producto || '-'}</td>
                      <td>{pedido.fecha ?? '-'}</td>
                      <td>$ {Number(pedido.total || 0).toLocaleString('es-CO')}</td>
                      <td>
                        <span className={`badge ${obtenerEstadoClass(pedido.estado)}`}>{pedido.estado}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="action-btn edit-inline"
                          onClick={() => abrirEditar(pedido)}
                          title="Editar"
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          type="button"
                          className="action-btn delete-inline"
                          onClick={() => eliminarPedido(pedido)}
                          title="Eliminar"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    {listaPedidos.length === 0
                      ? 'No hay pedidos registrados.'
                      : 'No se encontraron pedidos que coincidan con la búsqueda.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="table-footer">
          <span>Mostrando {pedidosFiltrados.length} de {listaPedidos.length} registros</span>
        </footer>
      </section>

      {mostrarModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            padding: '25px',
            width: '420px',
            maxWidth: '90%',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}>
            <h3 style={{ marginBottom: '15px', color: '#1B4332' }}>
              {pedidoEditando ? 'Editar Pedido' : 'Nuevo Pedido'}
            </h3>
            <form onSubmit={guardarPedido}>
              <div style={{ marginBottom: '12px' }}>
                <label htmlFor="clientePedido" style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Cliente</label>
                <input
                  id="clientePedido"
                  type="text"
                  value={formDatos.cliente}
                  onChange={(e) => setFormDatos({ ...formDatos, cliente: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  placeholder="Ej: Distribuidora El Portal"
                  required
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label htmlFor="productoPedido" style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Producto / Pedido</label>
                <input
                  id="productoPedido"
                  list="catalogoProductos"
                  type="text"
                  value={formDatos.producto}
                  onChange={(e) => setFormDatos({ ...formDatos, producto: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  placeholder="Selecciona o escribe el pedido"
                  required
                />
                <datalist id="catalogoProductos">
                  {listaProductos.map((prod, idx) => (
                    <option key={prod.id ?? prod.idProducto ?? idx} value={prod.nombre} />
                  ))}
                </datalist>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label htmlFor="fechaPedido" style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Fecha</label>
                <input
                  id="fechaPedido"
                  type="date"
                  value={formDatos.fecha}
                  onChange={(e) => setFormDatos({ ...formDatos, fecha: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label htmlFor="totalPedido" style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Total ($)</label>
                <input
                  id="totalPedido"
                  type="text"
                  inputMode="numeric"
                  value={formDatos.total}
                  onChange={(e) => setFormDatos({ ...formDatos, total: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  placeholder="Ej: 255000"
                  required
                />
              </div>
              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="estadoPedido" style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Estado</label>
                <select
                  id="estadoPedido"
                  value={formDatos.estado}
                  onChange={(e) => setFormDatos({ ...formDatos, estado: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Entregado">Entregado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-danger" onClick={cerrarModal}>Cancelar</button>
                <button type="submit" className="btn btn-success">
                  {pedidoEditando ? 'Guardar Cambios' : 'Crear Pedido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}