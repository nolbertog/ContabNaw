import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { clientesAPI, pagosAPI, notasAPI, serviciosAPI, credencialesAPI } from '../services/api';
import MasterKeyModal from '../components/MasterKeyModal';

const TABS = [
  { id: 'info', label: 'Información', icon: '📋' },
  { id: 'pagos', label: 'Pagos', icon: '💰' },
  { id: 'servicios', label: 'Servicios', icon: '⚙️' },
  { id: 'credenciales', label: 'Credenciales', icon: '🔑' },
  { id: 'notas', label: 'Notas', icon: '📝' },
];

export default function ClienteDetalle() {
  const { id } = useParams();
  const [cliente, setCliente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [pagos, setPagos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [credenciales, setCredenciales] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [allServicios, setAllServicios] = useState([]);
  const [nuevaNota, setNuevaNota] = useState({ descripcion: '', tipoNota: 'observacion' });
  const [nuevoPago, setNuevoPago] = useState({});
  const [nuevaCredencial, setNuevaCredencial] = useState({});
  const [showPassword, setShowPassword] = useState({});

  // Estado para el modal de clave maestra
  const [masterKeyModal, setMasterKeyModal] = useState({ open: false, mode: '', credencialId: null });

  useEffect(() => {
    loadCliente();
    loadServicios();
  }, [id]);

  const loadCliente = async () => {
    try {
      const res = await clientesAPI.getById(id);
      setCliente(res.data);
    } catch (error) {
      console.error('Error loading cliente:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadServicios = async () => {
    try {
      const res = await serviciosAPI.list();
      setAllServicios(res.data);
    } catch (error) {
      console.error('Error loading servicios:', error);
    }
  };

  const loadPagos = async () => {
    try {
      const res = await clientesAPI.getPagos(id);
      setPagos(res.data.pagos || []);
    } catch (error) {
      console.error('Error loading pagos:', error);
    }
  };

  const loadNotas = async () => {
    try {
      const res = await clientesAPI.getNotas(id);
      setNotas(res.data);
    } catch (error) {
      console.error('Error loading notas:', error);
    }
  };

  const loadCredenciales = async () => {
    try {
      const res = await clientesAPI.getCredenciales(id);
      setCredenciales(res.data);
    } catch (error) {
      console.error('Error loading credenciales:', error);
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'pagos' && pagos.length === 0) loadPagos();
    if (tabId === 'notas' && notas.length === 0) loadNotas();
    if (tabId === 'credenciales' && credenciales.length === 0) loadCredenciales();
  };

  const handleCreateNota = async (e) => {
    e.preventDefault();
    try {
      await clientesAPI.createNota(id, nuevaNota);
      setNuevaNota({ descripcion: '', tipoNota: 'observacion' });
      loadNotas();
    } catch (error) {
      console.error('Error creating nota:', error);
    }
  };

  const handleCreatePago = async (e) => {
    e.preventDefault();
    try {
      await pagosAPI.create({ ...nuevoPago, idCliente: parseInt(id) });
      setNuevoPago({});
      loadPagos();
    } catch (error) {
      console.error('Error creating pago:', error);
    }
  };

  const handleCreateCredencial = async (e) => {
    e.preventDefault();
    // Abrir modal de clave maestra para crear
    setMasterKeyModal({ open: true, mode: 'create', credencialId: null });
  };

  const handleCreateCredencialWithKey = async (masterKey) => {
    await clientesAPI.createCredencial(id, nuevaCredencial, masterKey);
    setNuevaCredencial({});
    loadCredenciales();
  };

  const handleAssignServices = async (serviciosIds) => {
    try {
      await clientesAPI.assignServices(id, serviciosIds);
      loadCliente();
    } catch (error) {
      console.error('Error assigning services:', error);
    }
  };

  const handleRevealPassword = async (credencialId) => {
    setMasterKeyModal({ open: true, mode: 'reveal', credencialId });
  };

  const handleRevealWithKey = async (masterKey) => {
    const credencialId = masterKeyModal.credencialId;
    const res = await credencialesAPI.reveal(credencialId, masterKey);
    setShowPassword((prev) => ({ ...prev, [credencialId]: res.data.password }));
  };

  const handleMasterKeySubmit = async (masterKey) => {
    if (masterKeyModal.mode === 'create') {
      await handleCreateCredencialWithKey(masterKey);
    } else if (masterKeyModal.mode === 'reveal') {
      await handleRevealWithKey(masterKey);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Cliente no encontrado</p>
        <Link to="/clientes" className="text-primary-600 hover:text-primary-800 mt-2 inline-block">Volver a clientes</Link>
      </div>
    );
  }

  const getEstadoBadge = (estado) => {
    const badges = { activo: 'badge-success', suspendido: 'badge-warning', moroso: 'badge-danger', inactivo: 'badge-gray' };
    return badges[estado] || 'badge-gray';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link to="/clientes" className="text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              {cliente.nombreCompleto || cliente.razonSocial}
            </h1>
            <span className={`badge ${getEstadoBadge(cliente.estado)}`}>{cliente.estado}</span>
          </div>
          <p className="text-gray-500 mt-1">RUT: {cliente.rut} · {cliente.tipoCliente === 'empresa' ? 'Empresa' : 'Persona Natural'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-1 -mb-px">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab: Información */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Datos Generales</h3>
            <dl className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-50">
                <dt className="text-sm text-gray-500">Tipo</dt>
                <dd className="text-sm font-medium text-gray-900">{cliente.tipoCliente === 'empresa' ? 'Empresa' : 'Persona Natural'}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <dt className="text-sm text-gray-500">RUT</dt>
                <dd className="text-sm font-medium text-gray-900">{cliente.rut}</dd>
              </div>
              {cliente.giro && (
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <dt className="text-sm text-gray-500">Giro</dt>
                  <dd className="text-sm font-medium text-gray-900">{cliente.giro}</dd>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-gray-50">
                <dt className="text-sm text-gray-500">Teléfono</dt>
                <dd className="text-sm font-medium text-gray-900">{cliente.telefono || '-'}</dd>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <dt className="text-sm text-gray-500">Correo</dt>
                <dd className="text-sm font-medium text-gray-900">{cliente.correo || '-'}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-sm text-gray-500">Dirección</dt>
                <dd className="text-sm font-medium text-gray-900">{cliente.direccion || '-'}</dd>
              </div>
            </dl>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen Financiero</h3>
            <dl className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-50">
                <dt className="text-sm text-gray-500">Pagos Pendientes</dt>
                <dd className="text-sm font-medium text-red-600">{cliente.pagosPendientes || 0}</dd>
              </div>
              {cliente.ultimoPago && (
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <dt className="text-sm text-gray-500">Último Pago</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(cliente.ultimoPago.monto)}
                    <span className="text-gray-400 text-xs ml-1">({cliente.ultimoPago.mesCorrespondiente})</span>
                  </dd>
                </div>
              )}
              <div className="flex justify-between py-2">
                <dt className="text-sm text-gray-500">Estado</dt>
                <dd><span className={`badge ${getEstadoBadge(cliente.estado)}`}>{cliente.estado}</span></dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Tab: Pagos */}
      {activeTab === 'pagos' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Registrar Pago</h3>
            <form onSubmit={handleCreatePago} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                <input type="number" step="0.01" value={nuevoPago.monto || ''} onChange={(e) => setNuevoPago({ ...nuevoPago, monto: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mes Correspondiente</label>
                <input type="month" value={nuevoPago.mesCorrespondiente || ''} onChange={(e) => setNuevoPago({ ...nuevoPago, mesCorrespondiente: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                <select value={nuevoPago.metodoPago || ''} onChange={(e) => setNuevoPago({ ...nuevoPago, metodoPago: e.target.value })} className="input-field">
                  <option value="">Seleccionar</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="efectivo">Efectivo</option>
                  <option value="tarjeta">Tarjeta</option>
                  <option value="WebPay">WebPay</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea value={nuevoPago.observaciones || ''} onChange={(e) => setNuevoPago({ ...nuevoPago, observaciones: e.target.value })} className="input-field" rows="2" />
              </div>
              <div>
                <button type="submit" className="btn-primary">Registrar Pago</button>
              </div>
            </form>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de Pagos</h3>
            {pagos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Mes</th>
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Monto</th>
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Estado</th>
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Método</th>
                      <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pagos.map((pago) => (
                      <tr key={pago.idPago}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{pago.mesCorrespondiente}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(pago.monto)}
                        </td>
                        <td className="px-4 py-3"><span className={`badge ${pago.estado === 'pagado' ? 'badge-success' : 'badge-warning'}`}>{pago.estado}</span></td>
                        <td className="px-4 py-3 text-sm text-gray-600">{pago.metodoPago || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{pago.fechaPago}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">Sin pagos registrados</p>
            )}
          </div>
        </div>
      )}

      {/* Tab: Servicios */}
      {activeTab === 'servicios' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Servicios Asignados</h3>
          <div className="space-y-3 mb-6">
            {cliente.Servicios?.map((servicio) => (
              <div key={servicio.idServicio} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{servicio.nombre}</p>
                  {servicio.precioMensual > 0 && (
                    <p className="text-xs text-gray-500">
                      {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(servicio.precioMensual)}/mes
                    </p>
                  )}
                </div>
              </div>
            ))}
            {(!cliente.Servicios || cliente.Servicios.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-4">Sin servicios asignados</p>
            )}
          </div>

          <h4 className="text-md font-semibold text-gray-900 mb-3">Asignar/Quitar Servicios</h4>
          <div className="space-y-2">
            {allServicios.map((servicio) => {
              const isAssigned = cliente.Servicios?.some((s) => s.idServicio === servicio.idServicio);
              return (
                <label key={servicio.idServicio} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAssigned}
                    onChange={() => {
                      const currentIds = cliente.Servicios?.map((s) => s.idServicio) || [];
                      const newIds = isAssigned
                        ? currentIds.filter((sid) => sid !== servicio.idServicio)
                        : [...currentIds, servicio.idServicio];
                      handleAssignServices(newIds);
                    }}
                    className="rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">{servicio.nombre}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Credenciales */}
      {activeTab === 'credenciales' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Nueva Credencial</h3>
            <form onSubmit={handleCreateCredencial} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sistema</label>
                <input type="text" value={nuevaCredencial.tipoSistema || ''} onChange={(e) => setNuevaCredencial({ ...nuevaCredencial, tipoSistema: e.target.value })} className="input-field" placeholder="Ej: SII, Previred, Banco" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                <input type="text" value={nuevaCredencial.usuario || ''} onChange={(e) => setNuevaCredencial({ ...nuevaCredencial, usuario: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <input type="password" value={nuevaCredencial.password || ''} onChange={(e) => setNuevaCredencial({ ...nuevaCredencial, password: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                <input type="url" value={nuevaCredencial.url || ''} onChange={(e) => setNuevaCredencial({ ...nuevaCredencial, url: e.target.value })} className="input-field" placeholder="https://" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea value={nuevaCredencial.observaciones || ''} onChange={(e) => setNuevaCredencial({ ...nuevaCredencial, observaciones: e.target.value })} className="input-field" rows="2" />
              </div>
              <div>
                <button type="submit" className="btn-primary">Guardar Credencial</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Credenciales Guardadas</h3>
            {credenciales.length > 0 ? (
              <div className="space-y-3">
                {credenciales.map((cred) => (
                  <div key={cred.idCredencial} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{cred.tipoSistema}</p>
                        <p className="text-sm text-gray-500 mt-0.5">Usuario: {cred.usuario}</p>
                        {cred.url && <p className="text-xs text-gray-400 mt-0.5">URL: {cred.url}</p>}
                        {cred.observaciones && <p className="text-xs text-gray-400 mt-0.5">{cred.observaciones}</p>}
                      </div>
                      <button
                        onClick={() => handleRevealPassword(cred.idCredencial)}
                        className="text-sm text-primary-600 hover:text-primary-800 font-medium"
                      >
                        {showPassword[cred.idCredencial] ? 'Ocultar' : 'Revelar'}
                      </button>
                    </div>
                    {showPassword[cred.idCredencial] && (
                      <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                        <p className="text-sm font-mono text-gray-700">{showPassword[cred.idCredencial]}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">Sin credenciales guardadas</p>
            )}
          </div>
        </div>
      )}

      {/* Tab: Notas */}
      {activeTab === 'notas' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Nueva Nota</h3>
            <form onSubmit={handleCreateNota} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select value={nuevaNota.tipoNota} onChange={(e) => setNuevaNota({ ...nuevaNota, tipoNota: e.target.value })} className="input-field w-auto">
                  <option value="observacion">Observación</option>
                  <option value="llamada">Llamada</option>
                  <option value="reunion">Reunión</option>
                  <option value="acuerdo">Acuerdo</option>
                  <option value="seguimiento">Seguimiento</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  value={nuevaNota.descripcion}
                  onChange={(e) => setNuevaNota({ ...nuevaNota, descripcion: e.target.value })}
                  className="input-field"
                  rows="3"
                  required
                  placeholder="Escribe una nota sobre este cliente..."
                />
              </div>
              <button type="submit" className="btn-primary">Agregar Nota</button>
            </form>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de Notas</h3>
            {notas.length > 0 ? (
              <div className="space-y-4">
                {notas.map((nota) => (
                  <div key={nota.idNota} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${
                          nota.tipoNota === 'llamada' ? 'badge-info' :
                          nota.tipoNota === 'reunion' ? 'badge-warning' :
                          nota.tipoNota === 'acuerdo' ? 'badge-success' :
                          nota.tipoNota === 'seguimiento' ? 'badge-danger' :
                          'badge-gray'
                        }`}>
                          {nota.tipoNota}
                        </span>
                        <span className="text-xs text-gray-400">{nota.fecha}</span>
                      </div>
                      {nota.creador && (
                        <span className="text-xs text-gray-400">{nota.creador.nombre}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{nota.descripcion}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">Sin notas registradas</p>
            )}
          </div>
        </div>
      )}

      {/* Modal de clave maestra */}
      <MasterKeyModal
        open={masterKeyModal.open}
        onClose={() => setMasterKeyModal({ open: false, mode: '', credencialId: null })}
        onSubmit={handleMasterKeySubmit}
        title={masterKeyModal.mode === 'create' ? 'Guardar Credencial' : 'Revelar Contraseña'}
        description={
          masterKeyModal.mode === 'create'
            ? 'Ingresa la clave maestra para encriptar y guardar esta credencial.'
            : 'Ingresa la clave maestra para desencriptar y revelar la contraseña.'
        }
      />
    </div>
  );
}
