import { useState, useEffect } from 'react';
import { serviciosAPI } from '../services/api';

export default function Servicios() {
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadServicios();
  }, []);

  const loadServicios = async () => {
    try {
      const res = await serviciosAPI.list();
      setServicios(res.data);
    } catch (error) {
      console.error('Error loading servicios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await serviciosAPI.create(formData);
      setShowModal(false);
      setFormData({});
      loadServicios();
    } catch (error) {
      console.error('Error creating servicio:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Servicios</h1>
          <p className="text-gray-500 mt-1">Catálogo de servicios ofrecidos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Nuevo Servicio</button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {servicios.map((servicio) => (
            <div key={servicio.idServicio} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{servicio.nombre}</h3>
                {!servicio.activo && <span className="badge-gray text-xs">Inactivo</span>}
              </div>
              {servicio.descripcion && (
                <p className="text-sm text-gray-500 mb-3">{servicio.descripcion}</p>
              )}
              {servicio.precioMensual > 0 && (
                <p className="text-lg font-bold text-primary-600">
                  {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(servicio.precioMensual)}
                  <span className="text-sm font-normal text-gray-400">/mes</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal crear servicio */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Nuevo Servicio</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input type="text" value={formData.nombre || ''} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea value={formData.descripcion || ''} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} className="input-field" rows="3" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio Mensual</label>
                <input type="number" step="0.01" value={formData.precioMensual || ''} onChange={(e) => setFormData({ ...formData, precioMensual: e.target.value })} className="input-field" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Crear Servicio</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
