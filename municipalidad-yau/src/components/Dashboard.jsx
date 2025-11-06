// src/components/Dashboard.jsx - MEJORADO CON ANIMACIONES Y GRADIENTES
import React, { useState, useEffect } from 'react';
import { BarChart3, Clock, CheckCircle, AlertTriangle, Users, TrendingUp } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = ({ tramites, metricas }) => {
  const [stats, setStats] = useState({
    total: 0,
    pendientes: 0,
    completados: 0,
    enRiesgo: 0,
    tiempoPromedio: 0
  });

  useEffect(() => {
    if (tramites && tramites.length > 0) {
      const pendientes = tramites.filter(t => t.estado === 'pendiente' || t.estado === 'en_revision').length;
      const completados = tramites.filter(t => t.estado === 'aprobado').length;
      const enRiesgo = tramites.filter(t => {
        const riesgo = t.riesgo?.nivel || t.riesgo_ml;
        return riesgo === 'alto' || riesgo === 'medio';
      }).length;
      
      // CORRECCIÓN: Calcular tiempo promedio correctamente
      const tramitesConTiempo = tramites.filter(t => {
        const tiempo = t.tiempo_transcurrido || t.tiempoTranscurrido || 0;
        return tiempo > 0 && tiempo < 1000; // Filtrar valores anormales
      });
      
      const tiempoTotal = tramitesConTiempo.reduce((sum, t) => {
        const tiempo = t.tiempo_transcurrido || t.tiempoTranscurrido || 0;
        return sum + Number(tiempo);
      }, 0);

      const promedio = tramitesConTiempo.length > 0 
        ? (tiempoTotal / tramitesConTiempo.length).toFixed(1) 
        : 0;

      setStats({
        total: tramites.length,
        pendientes,
        completados,
        enRiesgo,
        tiempoPromedio: promedio
      });
    }
  }, [tramites]);

  const StatCard = ({ title, value, icon: Icon, color, subtitle, bgColor }) => (
    <div className={`${bgColor} rounded-2xl shadow-xl p-6 transform hover:scale-105 transition-all duration-500 animate-fade-in delay-100`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-2 opacity-0 animate-fade-in delay-200">{title}</p>
          <p className={`text-4xl font-bold ${color} mb-2 opacity-0 animate-fade-in delay-300`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 opacity-0 animate-fade-in delay-400">{subtitle}</p>}
        </div>
        <div className={`p-4 rounded-full ${color} bg-opacity-20 backdrop-blur-sm shadow-lg opacity-0 animate-fade-in delay-500`}>
          <Icon className={`${color} drop-shadow-lg`} size={32} />
        </div>
      </div>
    </div>
  );

  const tramitesPorTipo = tramites.reduce((acc, t) => {
    const tipo = t.tipo || t.tipo_nombre;
    if (!acc[tipo]) {
      acc[tipo] = { tipo, total: 0, pendientes: 0, completados: 0 };
    }
    acc[tipo].total++;
    if (t.estado === 'pendiente' || t.estado === 'en_revision') acc[tipo].pendientes++;
    if (t.estado === 'aprobado') acc[tipo].completados++;
    return acc;
  }, {});

  const datosGraficoTipos = Object.values(tramitesPorTipo).slice(0, 7); // Limitar a 7 para mejor visualización

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Mejorado con Gradientes Ricos */}
      <div className="bg-gradient-to-br from-blue-700 via-indigo-800 to-purple-900 rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden animate-fade-in">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -mr-36 -mt-36 blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32 blur-xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-3">
            <BarChart3 size={48} className="drop-shadow-lg" />
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">Sistema de Gestión de Trámites</h1>
              <p className="text-blue-100 text-lg font-medium">Municipalidad Provincial de Yau</p>
            </div>
          </div>
          <p className="text-blue-200 text-base mt-4 flex items-center gap-3 backdrop-blur-sm bg-white/5 px-4 py-2 rounded-full inline-flex">
            <TrendingUp size={20} className="animate-pulse" />
            Panel de Control con Machine Learning - Datos en tiempo real
          </p>
        </div>
      </div>

      {/* Stats Cards Mejoradas con Gradientes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Trámites"
          value={stats.total}
          icon={BarChart3}
          color="text-blue-600 bg-gradient-to-br from-blue-50 to-blue-100"
          bgColor="bg-white/80 backdrop-blur-sm"
          subtitle="Todos los registros"
        />
        <StatCard
          title="En Proceso"
          value={stats.pendientes}
          icon={Clock}
          color="text-amber-600 bg-gradient-to-br from-amber-50 to-yellow-100"
          bgColor="bg-white/80 backdrop-blur-sm"
          subtitle="Pendientes y en revisión"
        />
        <StatCard
          title="Completados"
          value={stats.completados}
          icon={CheckCircle}
          color="text-emerald-600 bg-gradient-to-br from-emerald-50 to-green-100"
          bgColor="bg-white/80 backdrop-blur-sm"
          subtitle="Trámites finalizados"
        />
        <StatCard
          title="En Riesgo"
          value={stats.enRiesgo}
          icon={AlertTriangle}
          color="text-red-600 bg-gradient-to-br from-red-50 to-rose-100"
          bgColor="bg-white/80 backdrop-blur-sm"
          subtitle="Requieren atención"
        />
      </div>

      {/* Metrics Row Mejorada */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Tiempo Promedio - CORREGIDO Y ESTILIZADO */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 animate-fade-in delay-600">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
              <Clock className="text-blue-600" size={28} />
              Tiempo Promedio de Atención
            </h3>
          </div>
          <div className="text-center py-8">
            <div className="inline-flex items-baseline gap-3">
              <span className="text-7xl font-bold text-blue-600 drop-shadow-lg">{stats.tiempoPromedio}</span>
              <span className="text-3xl text-gray-500 font-medium">días</span>
            </div>
            <div className="text-gray-500 mt-3 text-lg">por trámite</div>
            
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl shadow-inner">
                  <div className="font-semibold text-gray-700 mb-2">Meta</div>
                  <div className="text-3xl font-bold text-green-600">10</div>
                  <div className="text-xs text-gray-500">días</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-inner">
                  <div className="font-semibold text-gray-700 mb-2">Variación</div>
                  <div className={`text-3xl font-bold ${Number(stats.tiempoPromedio) > 10 ? 'text-red-600' : 'text-green-600'}`}>
                    {Number(stats.tiempoPromedio) > 10 ? '+' : '-'}
                    {Math.abs(Number(stats.tiempoPromedio) - 10).toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">días</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Distribución de Estados Mejorada */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 animate-fade-in delay-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
              <Users className="text-blue-600" size={28} />
              Distribución de Estados
            </h3>
          </div>
          <div className="space-y-4">
            {[
              { estado: 'Pendiente', count: tramites.filter(t => t.estado === 'pendiente').length, color: 'bg-gray-500', icon: '⏳' },
              { estado: 'En Revisión', count: tramites.filter(t => t.estado === 'en_revision').length, color: 'bg-yellow-500', icon: '📋' },
              { estado: 'Observado', count: tramites.filter(t => t.estado === 'observado').length, color: 'bg-orange-500', icon: '⚠️' },
              { estado: 'Aprobado', count: tramites.filter(t => t.estado === 'aprobado').length, color: 'bg-green-500', icon: '✅' },
              { estado: 'Rechazado', count: tramites.filter(t => t.estado === 'rechazado').length, color: 'bg-red-500', icon: '❌' },
            ].map(({ estado, count, color, icon }, idx) => {
              const porcentaje = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : 0;
              return (
                <div key={estado} className="group hover:bg-gray-50/50 p-3 rounded-xl transition-all duration-300 animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xl drop-shadow-sm">{icon}</span>
                      <span className="text-base font-semibold text-gray-800">{estado}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-bold text-gray-900">{count}</span>
                      <span className="text-sm text-gray-500">({porcentaje}%)</span>
                    </div>
                  </div>
                  <div className="bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div 
                      className={`${color} h-full rounded-full transition-all duration-700 ease-out shadow-md`} 
                      style={{ width: `${porcentaje}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts Mejorados con Estilos Personalizados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 animate-fade-in delay-800">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <BarChart3 size={24} className="text-blue-600" />
            Trámites por Tipo
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={datosGraficoTipos}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f0f8ff" />
              <XAxis 
                dataKey="tipo" 
                angle={-45} 
                textAnchor="end" 
                height={120} 
                fontSize={12}
                tick={{ fill: '#64748b', fontWeight: 'bold' }}
              />
              <YAxis tick={{ fill: '#64748b', fontWeight: 'bold' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255,255,255,0.95)', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  fontWeight: 'bold'
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="completados" fill="url(#completados)" name="Completados" radius={[10, 10, 0, 0]} />
              <Bar dataKey="pendientes" fill="url(#pendientes)" name="Pendientes" radius={[10, 10, 0, 0]} />
              <defs>
                <linearGradient id="completados" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.2}/>
                </linearGradient>
                <linearGradient id="pendientes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 animate-fade-in delay-900">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <TrendingUp size={24} className="text-blue-600" />
            Tendencia Mensual
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={metricas.tendenciaMensual}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f0f8ff" />
              <XAxis dataKey="mes" tick={{ fill: '#64748b', fontWeight: 'bold' }} />
              <YAxis tick={{ fill: '#64748b', fontWeight: 'bold' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255,255,255,0.95)', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  fontWeight: 'bold'
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line 
                type="monotone" 
                dataKey="tramites" 
                stroke="url(#tramites)" 
                name="Total" 
                strokeWidth={4}
                dot={{ fill: '#3b82f6', strokeWidth: 3, r: 6 }}
                activeDot={{ r: 8, strokeWidth: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="completados" 
                stroke="url(#completadosLine)" 
                name="Completados" 
                strokeWidth={4}
                dot={{ fill: '#10b981', strokeWidth: 3, r: 6 }}
                activeDot={{ r: 8, strokeWidth: 3 }}
              />
              <defs>
                <linearGradient id="tramites" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.2}/>
                </linearGradient>
                <linearGradient id="completadosLine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;