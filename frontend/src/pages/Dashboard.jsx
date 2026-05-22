import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function KpiCard({ title, value, icon, color, format }) {
  const formatted = format === 'currency'
    ? new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value)
    : value;

  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${color || 'text-gray-900'}`}>{formatted}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [ingresos, setIngresos] = useState([]);
  const [estadoClientes, setEstadoClientes] = useState([]);
  const [pagosPorMes, setPagosPorMes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [ultimosPagos, setUltimosPagos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        kpisRes, ingresosRes, estadoRes, pagosRes,
        serviciosRes, alertasRes, ultimosPagosRes,
      ] = await Promise.all([
        dashboardAPI.getKPIs(),
        dashboardAPI.getIngresosMensuales(),
        dashboardAPI.getEstadoClientes(),
        dashboardAPI.getPagosPorMes(),
        dashboardAPI.getServiciosMasContratados(),
        dashboardAPI.getAlertas(),
        dashboardAPI.getUltimosPagos(),
      ]);

      setKpis(kpisRes.data);
      setIngresos(ingresosRes.data);
      setEstadoClientes(estadoRes.data);
      setPagosPorMes(pagosRes.data);
      setServicios(serviciosRes.data);
      setAlertas(alertasRes.data);
      setUltimosPagos(ultimosPagosRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Resumen ejecutivo del sistema</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Clientes Activos" value={kpis?.clientesActivos || 0} icon="👥" color="text-blue-600" />
        <KpiCard title="Clientes Morosos" value={kpis?.clientesMorosos || 0} icon="⚠️" color="text-red-600" />
        <KpiCard title="Ingresos del Mes" value={kpis?.ingresosMes || 0} icon="💰" format="currency" color="text-green-600" />
        <KpiCard title="Pagos Pendientes" value={kpis?.pagosPendientes || 0} icon="📋" color="text-yellow-600" />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ingresos mensuales */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ingresos Mensuales</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ingresos}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mesCorrespondiente" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value)}
              />
              <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Estado de clientes */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado de Clientes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={estadoClientes}
                dataKey="cantidad"
                nameKey="estado"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ estado, cantidad }) => `${estado}: ${cantidad}`}
              >
                {estadoClientes.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Pagos por mes */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pagos Realizados por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pagosPorMes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mesCorrespondiente" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Servicios más contratados */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Servicios Más Contratados</h3>
          <div className="space-y-3">
            {servicios.slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{s.nombre}</span>
                <span className="badge-info">{s.cantidad} clientes</span>
              </div>
            ))}
            {servicios.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Sin datos disponibles</p>
            )}
          </div>
        </div>
      </div>

      {/* Últimos pagos y alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Últimos pagos */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Últimos Pagos</h3>
          <div className="space-y-3">
            {ultimosPagos.slice(0, 5).map((pago) => (
              <div key={pago.idPago} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {pago.Cliente?.nombreCompleto || pago.Cliente?.razonSocial || 'Cliente'}
                  </p>
                  <p className="text-xs text-gray-500">{pago.mesCorrespondiente}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-green-600">
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(pago.monto)}
                  </p>
                  <span className={`badge ${pago.estado === 'pagado' ? 'badge-success' : 'badge-warning'}`}>
                    {pago.estado}
                  </span>
                </div>
              </div>
            ))}
            {ultimosPagos.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Sin pagos registrados</p>
            )}
          </div>
        </div>

        {/* Alertas */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas Recientes</h3>
          <div className="space-y-3">
            {alertas.slice(0, 5).map((alerta) => (
              <div key={alerta.idNotificacion} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                <span className="text-lg mt-0.5">
                  {alerta.tipo === 'alerta' ? '🔴' : alerta.tipo === 'vencimiento' ? '⏰' : 'ℹ️'}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-900">{alerta.titulo}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{alerta.mensaje}</p>
                </div>
              </div>
            ))}
            {alertas.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Sin alertas pendientes</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
