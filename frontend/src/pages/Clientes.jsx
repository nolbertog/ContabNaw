import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clientesAPI } from '../services/api';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ tipoCliente: 'natural' });
  const navigate = useNavigate();

  useEffect(() => {
    loadClientes();
  }, [page, estadoFiltro]);

  const loadClientes = async () => {
    try {
      const params = { page, limit: 20 };
      if (estadoFiltro) params.estado = estadoFiltro;
      if (search) params.search = search;

      const res = await clientesAPI.list(params);
      setClientes(res.data.clientes);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error('Error loading clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadClientes();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await clientesAPI.create(formData);
      setShowModal(false);
      setFormData({ tipoCliente: 'natural' });
      loadClientes();
    } catch (error) {
      console.error('Error creating cliente:', error);
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      activo: 'badge-success',
      suspendido: 'badge-warning',
      moroso: 'badge-danger',
      inactivo: 'badge-gray',
    };
    return badges[estado] || 'badge-gray';
  };

  const getNombre = (cliente) => {
    return cliente.tipoCliente === 'empresa' ? cliente.razonSocial : cliente.nombreCompleto;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">Gestión de clientes y empresas</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Nuevo Cliente
        </button>
      </div>

      {/* Filtros */}
      <div className="card">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, RUT o email..."
              className="input-field"
            />
          </div>
          <select
            value={estadoFiltro}
            onChange={(e) => { setEstadoFiltro(e.target.value); setPage(1); }}
            className="input-field w-auto"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="moroso">Moroso</option>
            <option value="suspendido">Suspendido</option>
            <option value="inactivo">Inactivo</option>
          </select>
          <button type="submit" className="btn-secondary">Buscar</button>
        </form>
      </div>

      {/* Tabla */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nombre</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">RUT</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contacto</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Registro</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {clientes.map((cliente) => (
                    <tr
                      key={cliente.idCliente}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/clientes/${cliente.idCliente}`)}
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-900">{getNombre(cliente)}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{cliente.rut}</td>
                      <td className="px-6 py-4">
                        <span className={`badge ${cliente.tipoCliente === 'empresa' ? 'badge-info' : 'badge-success'}`}>
                          {cliente.tipoCliente === 'empresa' ? 'Empresa' : 'Natural'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">{cliente.correo}</div>
                        <div className="text-xs text-gray-400">{cliente.telefono}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`badge ${getEstadoBadge(cliente.estado)}`}>{cliente.estado}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{cliente.fechaRegistro}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/clientes/${cliente.idCliente}`}
                          className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {clientes.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                No se encontraron clientes
              </div>
            )}

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary text-sm"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">Página {page} de {totalPages}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-secondary text-sm"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal crear cliente */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Nuevo Cliente</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Cliente</label>
                <select
                  value={formData.tipoCliente || 'natural'}
                  onChange={(e) => setFormData({ ...formData, tipoCliente: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="natural">Persona Natural</option>
                  <option value="empresa">Empresa</option>
                </select>
              </div>

              {formData.tipoCliente === 'empresa' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Razón Social</label>
                  <input
                    type="text"
                    value={formData.razonSocial || ''}
                    onChange={(e) => setFormData({ ...formData, razonSocial: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    value={formData.nombreCompleto || ''}
                    onChange={(e) => setFormData({ ...formData, nombreCompleto: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">RUT</label>
                <input
                  type="text"
                  value={formData.rut || ''}
                  onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                  className="input-field"
                  placeholder="12.345.678-9"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={formData.telefono || ''}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
                  <input
                    type="email"
                    value={formData.correo || ''}
                    onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                <textarea
                  value={formData.direccion || ''}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="input-field"
                  rows="2"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Crear Cliente</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
