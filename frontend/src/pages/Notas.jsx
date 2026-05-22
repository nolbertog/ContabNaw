import { useState, useEffect } from 'react';
import { clientesAPI } from '../services/api';
import { Link } from 'react-router-dom';

export default function Notas() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notasPorCliente, setNotasPorCliente] = useState({});

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      const res = await clientesAPI.list({ limit: 50 });
      setClientes(res.data.clientes);

      // Cargar notas de cada cliente
      const notasMap = {};
      await Promise.all(
        res.data.clientes.map(async (cliente) => {
          try {
            const notasRes = await clientesAPI.getNotas(cliente.idCliente);
            if (notasRes.data.length > 0) {
              notasMap[cliente.idCliente] = notasRes.data;
            }
          } catch (e) {
            // ignore
          }
        })
      );
      setNotasPorCliente(notasMap);
    } catch (error) {
      console.error('Error loading clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  const clienteIdsConNotas = Object.keys(notasPorCliente);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Notas y Seguimiento</h1>
        <p className="text-gray-500 mt-1">Todas las notas registradas por cliente</p>
      </div>

      {clienteIdsConNotas.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg mb-2">No hay notas registradas</p>
          <p className="text-sm text-gray-400">Las notas se agregan desde la ficha de cada cliente</p>
        </div>
      ) : (
        <div className="space-y-6">
          {clienteIdsConNotas.map((idCliente) => {
            const cliente = clientes.find((c) => c.idCliente === parseInt(idCliente));
            const notas = notasPorCliente[idCliente];
            return (
              <div key={idCliente} className="card">
                <div className="flex items-center justify-between mb-4">
                  <Link to={`/clientes/${idCliente}`} className="text-lg font-semibold text-primary-600 hover:text-primary-800">
                    {cliente?.nombreCompleto || cliente?.razonSocial || 'Cliente'}
                  </Link>
                  <span className="badge-info">{notas.length} nota(s)</span>
                </div>
                <div className="space-y-3">
                  {notas.slice(0, 5).map((nota) => (
                    <div key={nota.idNota} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`badge ${
                          nota.tipoNota === 'llamada' ? 'badge-info' :
                          nota.tipoNota === 'reunion' ? 'badge-warning' :
                          nota.tipoNota === 'acuerdo' ? 'badge-success' :
                          nota.tipoNota === 'seguimiento' ? 'badge-danger' :
                          'badge-gray'
                        }`}>{nota.tipoNota}</span>
                        <span className="text-xs text-gray-400">{nota.fecha}</span>
                        {nota.creador && <span className="text-xs text-gray-400 ml-auto">{nota.creador.nombre}</span>}
                      </div>
                      <p className="text-sm text-gray-700">{nota.descripcion}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
