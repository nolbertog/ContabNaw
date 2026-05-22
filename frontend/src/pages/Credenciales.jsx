import { useState, useEffect } from 'react';
import { clientesAPI, credencialesAPI } from '../services/api';
import { Link } from 'react-router-dom';
import MasterKeyModal from '../components/MasterKeyModal';

export default function Credenciales() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [credencialesPorCliente, setCredencialesPorCliente] = useState({});
  const [showPassword, setShowPassword] = useState({});
  const [masterKeyModal, setMasterKeyModal] = useState({ open: false, credencialId: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await clientesAPI.list({ limit: 50 });
      setClientes(res.data.clientes);

      const credMap = {};
      await Promise.all(
        res.data.clientes.map(async (cliente) => {
          try {
            const credRes = await clientesAPI.getCredenciales(cliente.idCliente);
            if (credRes.data.length > 0) {
              credMap[cliente.idCliente] = credRes.data;
            }
          } catch (e) {
            // ignore
          }
        })
      );
      setCredencialesPorCliente(credMap);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReveal = async (credencialId) => {
    setMasterKeyModal({ open: true, credencialId });
  };

  const handleRevealWithKey = async (masterKey) => {
    const res = await credencialesAPI.reveal(masterKeyModal.credencialId, masterKey);
    setShowPassword((prev) => ({ ...prev, [masterKeyModal.credencialId]: res.data.password }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  const clienteIdsConCredenciales = Object.keys(credencialesPorCliente);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Credenciales</h1>
        <p className="text-gray-500 mt-1">Accesos a sistemas de clientes (encriptados)</p>
      </div>

      {clienteIdsConCredenciales.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg mb-2">No hay credenciales registradas</p>
          <p className="text-sm text-gray-400">Las credenciales se agregan desde la ficha de cada cliente</p>
        </div>
      ) : (
        <div className="space-y-6">
          {clienteIdsConCredenciales.map((idCliente) => {
            const cliente = clientes.find((c) => c.idCliente === parseInt(idCliente));
            const credenciales = credencialesPorCliente[idCliente];
            return (
              <div key={idCliente} className="card">
                <div className="flex items-center justify-between mb-4">
                  <Link to={`/clientes/${idCliente}`} className="text-lg font-semibold text-primary-600 hover:text-primary-800">
                    {cliente?.nombreCompleto || cliente?.razonSocial || 'Cliente'}
                  </Link>
                  <span className="badge-info">{credenciales.length} credencial(es)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {credenciales.map((cred) => (
                    <div key={cred.idCredencial} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{cred.tipoSistema}</p>
                          <p className="text-sm text-gray-500">Usuario: {cred.usuario}</p>
                          {cred.url && (
                            <a href={cred.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-800 block mt-1">
                              {cred.url}
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleReveal(cred.idCredencial)}
                          className="text-sm text-primary-600 hover:text-primary-800 font-medium"
                        >
                          {showPassword[cred.idCredencial] ? 'Ocultar' : 'Revelar'}
                        </button>
                      </div>
                      {showPassword[cred.idCredencial] && (
                        <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                          <p className="text-sm font-mono text-gray-700 break-all">{showPassword[cred.idCredencial]}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de clave maestra */}
      <MasterKeyModal
        open={masterKeyModal.open}
        onClose={() => setMasterKeyModal({ open: false, credencialId: null })}
        onSubmit={handleRevealWithKey}
        title="Revelar Contraseña"
        description="Ingresa la clave maestra para desencriptar y revelar la contraseña."
      />
    </div>
  );
}
