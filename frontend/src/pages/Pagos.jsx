import { useState, useEffect } from 'react';
import { pagosAPI } from '../services/api';
import { Link } from 'react-router-dom';

export default function Pagos() {
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [mesFiltro, setMesFiltro] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadPagos();
  }, [page, estadoFiltro, mesFiltro]);

  const loadPagos = async () => {
    try {
      const params = { page, limit: 20 };
      if (estadoFiltro) params.estado = estadoFiltro;
      if (mesFiltro) params.mes = mesFiltro;

      const res = await pagosAPI.list(params);
      setPagos(res.data.pagos);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error('Error loading pagos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pagos</h1>
        <p className="text-gray-500 mt-1">Historial de pagos y transacciones</p>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <select
            value={estadoFiltro}
            onChange={(e) => { setEstadoFiltro(e.target.value); setPage(1); }}
            className="input-field w-auto"
          >
            <option value="">Todos los estados</option>
            <option value="pagado">Pagado</option>
            <option value="pendiente">Pendiente</option>
            <option value="parcial">Parcial</option>
            <option value="anulado">Anulado</option>
          </select>
          <input
            type="month"
            value={mesFiltro}
            onChange={(e) => { setMesFiltro(e.target.value); setPage(1); }}
            className="input-field w-auto"
            placeholder="Filtrar por mes"
          />
        </div>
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
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">RUT</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Mes</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Monto</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Método</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pagos.map((pago) => (
                    <tr key={pago.idPago} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/clientes/${pago.Cliente?.idCliente}`} className="text-sm font-medium text-primary-600 hover:text-primary-800">
                          {pago.Cliente?.nombreCompleto || pago.Cliente?.razonSocial || 'Cliente'}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{pago.Cliente?.rut}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{pago.mesCorrespondiente}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(pago.monto)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`badge ${
                          pago.estado === 'pagado' ? 'badge-success' :
                          pago.estado === 'pendiente' ? 'badge-warning' :
                          pago.estado === 'parcial' ? 'badge-info' :
                          'badge-gray'
                        }`}>{pago.estado}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{pago.metodoPago || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{pago.fechaPago}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagos.length === 0 && (
              <div className="text-center py-12 text-gray-400">No se encontraron pagos</div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm">Anterior</button>
                <span className="text-sm text-gray-600">Página {page} de {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary text-sm">Siguiente</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
