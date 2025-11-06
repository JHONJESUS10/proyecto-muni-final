// src/components/TramitesList.jsx - MEJORADO CON HOVERS Y GRADIENTES
import React, { useState } from 'react';
import { Search, Filter, TrendingUp, Clock, FileText, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const TramitesList = ({ tramites, onSelectTramite }) => {
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroCriticidad, setFiltroCriticidad] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [ordenar, setOrdenar] = useState('prioridad');

  const tramitesFiltrados = tramites
    .filter(t => {
      const codigo = t.id || t.codigo || '';
      const ciudadano = t.ciudadano || t.ciudadano_nombre || '';
      const tipo = t.tipo || t.tipo_nombre || '';
      
      const cumpleBusqueda = busqueda === '' || 
        codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
        ciudadano.toLowerCase().includes(busqueda.toLowerCase()) ||
        tipo.toLowerCase().includes(busqueda.toLowerCase());
      
      const cumpleEstado = filtroEstado === 'todos' || t.estado === filtroEstado;
      const cumpleCriticidad = filtroCriticidad === 'todos' || t.criticidad === filtroCriticidad;
      
      return cumpleBusqueda && cumpleEstado && cumpleCriticidad;
    })
    .sort((a, b) => {
      if (ordenar === 'prioridad') {
        const prioridadA = a.prioridad || a.prioridad_ml || 0;
        const prioridadB = b.prioridad || b.prioridad_ml || 0;
        return prioridadB - prioridadA;
      }
      if (ordenar === 'fecha') {
        const fechaA = new Date(a.fechaCreacion || a.fecha_creacion);
        const fechaB = new Date(b.fechaCreacion || b.fecha_creacion);
        return fechaB - fechaA;
      }
      if (ordenar === 'tiempo') {
        const tiempoA = a.tiempoTranscurrido || a.tiempo_transcurrido || 0;
        const tiempoB = b.tiempoTranscurrido || b.tiempo_transcurrido || 0;
        return tiempoB - tiempoA;
      }
      return 0;
    });

  const getEstadoColor = (estado) => {
    const colores = {
      pendiente: 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800',
      en_revision: 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800',
      observado: 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800',
      aprobado: 'bg-gradient-to-r from-green-100 to-green-200 text-green-800',
      rechazado: 'bg-gradient-to-r from-red-100 to-red-200 text-red-800'
    };
    return colores[estado] || 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800';
  };

  const getEstadoIcon = (estado) => {
    const iconos = {
      pendiente: Clock,
      en_revision: FileText,
      observado: AlertCircle,
      aprobado: CheckCircle,
      rechazado: XCircle
    };
    const Icon = iconos[estado] || Clock;
    return <Icon size={16} className="drop-shadow-sm" />;
  };

  const getPrioridadColor = (prioridad) => {
    if (prioridad >= 80) return 'text-red-600 font-bold drop-shadow-lg';
    if (prioridad >= 60) return 'text-orange-600 font-semibold drop-shadow-md';
    if (prioridad >= 40) return 'text-yellow-600 drop-shadow-sm';
    return 'text-gray-600';
  };

  const getRiesgoColor = (nivel) => {
    const colores = {
      alto: 'bg-gradient-to-r from-red-100 to-red-200 border-red-300 text-red-800',
      medio: 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-300 text-yellow-800',
      bajo: 'bg-gradient-to-r from-green-100 to-green-200 border-green-300 text-green-800'
    };
    return colores[nivel] || 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300 text-gray-800';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FileText className="text-blue-600" size={32} />
            Gestión de Trámites
          </h2>
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded-full">
            <TrendingUp size={16} className="animate-pulse" />
            <span>Ordenado por ML</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="relative group">
            <Search className="absolute left-4 top-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input
              type="text"
              placeholder="Buscar trámite, DNI o ciudadano..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
            />
          </div>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
          >
            <option value="todos">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_revision">En Revisión</option>
            <option value="observado">Observado</option>
            <option value="aprobado">Aprobado</option>
            <option value="rechazado">Rechazado</option>
          </select>

          <select
            value={filtroCriticidad}
            onChange={(e) => setFiltroCriticidad(e.target.value)}
            className="px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
          >
            <option value="todos">Todas las criticidades</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>

          <select
            value={ordenar}
            onChange={(e) => setOrdenar(e.target.value)}
            className="px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
          >
            <option value="prioridad">Ordenar por Prioridad ML</option>
            <option value="fecha">Ordenar por Fecha</option>
            <option value="tiempo">Ordenar por Tiempo</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-4 rounded-xl">
          <span className="font-semibold">Mostrando {tramitesFiltrados.length} de {tramites.length} trámites</span>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-red-500 to-red-600 shadow-lg"></div>
              Prioridad Alta
            </span>
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 shadow-lg"></div>
              Prioridad Media
            </span>
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-gray-400 to-gray-500 shadow-lg"></div>
              Prioridad Baja
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {tramitesFiltrados.map((tramite, idx) => {
          const codigo = tramite.id || tramite.codigo;
          const tipo = tramite.tipo || tramite.tipo_nombre;
          const ciudadano = tramite.ciudadano || tramite.ciudadano_nombre;
          const prioridad = tramite.prioridad || tramite.prioridad_ml || 0;
          const tiempoTranscurrido = tramite.tiempoTranscurrido || tramite.tiempo_transcurrido || 0;
          const tiempoEstimado = tramite.tiempoEstimado || tramite.tiempo_estimado_ml || 10;
          const riesgo = tramite.riesgo || (tramite.riesgo_ml ? { nivel: tramite.riesgo_ml } : null);
          const documentosCompletos = tramite.documentosCompletos ?? tramite.documentos_completos;
          
          return (
            <div
              key={codigo}
              onClick={() => onSelectTramite(tramite)}
              className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer border-l-6 hover:-translate-y-1 animate-fade-in"
              style={{ 
                borderLeftColor: prioridad >= 80 ? '#dc2626' : prioridad >= 60 ? '#f59e0b' : '#6b7280',
                animationDelay: `${idx * 50}ms`
              }}
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <span className="font-mono text-lg font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full shadow-md">{codigo}</span>
                      <span className={`px-3 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${getEstadoColor(tramite.estado)} shadow-md`}>
                        {getEstadoIcon(tramite.estado)}
                        {tramite.estado.replace('_', ' ').toUpperCase()}
                      </span>
                      {tramite.urgente && (
                        <span className="px-3 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg">
                          URGENTE
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-gray-800 mb-2 hover:text-blue-600 transition-colors">{tipo}</h3>
                    <p className="text-base text-gray-600 mb-4">
                      Ciudadano: <span className="font-semibold text-gray-900">{ciudadano}</span> | DNI: <span className="font-mono font-semibold">{tramite.dni}</span>
                    </p>

                    <div className="flex items-center gap-6 text-sm text-gray-500 bg-gray-50 p-3 rounded-xl">
                      <span className="flex items-center gap-2">
                        <Clock size={16} className="text-amber-600" />
                        {tiempoTranscurrido} días transcurridos
                      </span>
                      <span className="font-medium">Estimado: {tiempoEstimado} días</span>
                      <span className="capitalize font-medium">Criticidad: {tramite.criticidad}</span>
                    </div>

                    {!documentosCompletos && tramite.observaciones && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-orange-100 border-l-4 border-orange-400 rounded-xl shadow-md">
                        <AlertCircle size={20} className="inline text-orange-600" />
                        <span className="ml-2 text-sm font-medium text-orange-800">{tramite.observaciones}</span>
                      </div>
                    )}
                  </div>

                  <div className="ml-6 text-right space-y-3">
                    <div className={`text-4xl font-bold ${getPrioridadColor(prioridad)} drop-shadow-2xl`}>
                      {prioridad}
                    </div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Prioridad ML</div>

                    {riesgo && (
                      <div className={`mt-3 px-4 py-2 rounded-xl border-2 font-semibold ${getRiesgoColor(riesgo.nivel)} shadow-md`}>
                        Riesgo: <span className="uppercase">{riesgo.nivel}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {tramitesFiltrados.length === 0 && (
          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-16 text-center animate-fade-in">
            <Filter className="mx-auto text-gray-400 mb-6" size={64} />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">No se encontraron trámites</h3>
            <p className="text-gray-600 text-lg">Intenta ajustar los filtros de búsqueda</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TramitesList;