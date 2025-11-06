// src/App.js - FINAL FIXED: Compila sin errores, update funciona, ML reprocesa con mensaje full
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, Bell, Plus, CheckCircle, XCircle, AlertCircle, Edit, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import TramitesList from './components/TramitesList';
import TramiteForm from './components/TramiteForm';
import { datosMetricas } from './data/mockData';
import { MLSimulator } from './utils/mlSimulator';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [vistaActual, setVistaActual] = useState('dashboard');
  const [tramites, setTramites] = useState([]);
  const [tiposTramite, setTiposTramite] = useState([]);
  const [_tramiteSeleccionado, setTramiteSeleccionado] = useState(null);
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [comentarios, setComentarios] = useState('');

  useEffect(() => {
    cargarDatos();
    cargarTiposTramite();
    cargarRecomendaciones();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      cargarDatos();
      cargarRecomendaciones();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/tramites`);
      const data = await response.json();
      
      if (data.success) {
        const tramitesProcesados = MLSimulator.procesarLoteTramites(data.data);
        setTramites(tramitesProcesados);
      }
    } catch (error) {
      console.error('Error al cargar trámites:', error);
      setNotificaciones(prev => [...prev, {
        tipo: 'error',
        titulo: 'Error de conexión',
        descripcion: 'No se pudo conectar con el servidor. Usando datos de ejemplo.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const cargarTiposTramite = async () => {
    try {
      const response = await fetch(`${API_URL}/tipos-tramite`);
      const data = await response.json();
      
      if (data.success) {
        setTiposTramite(data.data);
      }
    } catch (error) {
      console.error('Error al cargar tipos de trámite:', error);
    }
  };

  const cargarRecomendaciones = async () => {
    try {
      const response = await fetch(`${API_URL}/ml/recomendaciones`);
      const data = await response.json();
      
      if (data.success && data.data.length > 0) {
        setNotificaciones(data.data);
      }
    } catch (error) {
      console.error('Error al cargar recomendaciones:', error);
    }
  };

  const procesarTramitesML = async () => {
    try {
      // CORREGIDO: plural "procesar-tramites"
      const response = await fetch(`${API_URL}/ml/procesar-tramites`, {
        method: 'POST'
      });
      const data = await response.json();
      console.log('ML Response:', data);

      if (data.success) {
        setNotificaciones(prev => [...prev, {
          tipo: 'success',
          titulo: 'ML Procesado',
          descripcion: `${data.procesados || 'Todos'} trámites procesados con Machine Learning`
        }]);
        cargarDatos();
      } else {
        throw new Error(data.message || 'No procesados');
      }
    } catch (error) {
      console.error('Error al procesar ML:', error);
      setNotificaciones(prev => [...prev, {
        tipo: 'error',
        titulo: 'Error ML',
        descripcion: 'No se pudo reprocesar. Verifica backend.'
      }]);
    }
  };

  const crearTramite = async (formData) => {
    try {
      setFormLoading(true);
      const response = await fetch(`${API_URL}/tramites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotificaciones(prev => [...prev, {
          tipo: 'success',
          titulo: 'Trámite creado',
          descripcion: `Trámite ${data.data.codigo} creado exitosamente`
        }]);
        setShowForm(false);
        cargarDatos();
        await procesarTramitesML();
      } else {
        throw new Error(data.message || 'Error al crear trámite');
      }
    } catch (error) {
      console.error('Error al crear trámite:', error);
      setNotificaciones(prev => [...prev, {
        tipo: 'error',
        titulo: 'Error',
        descripcion: error.message || 'No se pudo crear el trámite'
      }]);
    } finally {
      setFormLoading(false);
    }
  };

  const updateTramiteEstado = async (estado, comentarios = '') => {
    if (!_tramiteSeleccionado) return;
    try {
      const id = _tramiteSeleccionado.id || _tramiteSeleccionado.codigo;
      console.log('Updating trámite ID:', id, 'to estado:', estado);
      const response = await fetch(`${API_URL}/tramites/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado, comentarios })
      });
      
      const data = await response.json();
      console.log('Backend response:', data);
      
      if (data.success) {
        setNotificaciones(prev => [...prev, {
          tipo: 'success',
          titulo: 'Trámite Actualizado',
          descripcion: `Estado cambiado a "${estado}" con comentarios: ${comentarios}`
        }]);
        setShowDetail(false);
        setNuevoEstado('');
        setComentarios('');
        cargarDatos();
        await procesarTramitesML();
      } else {
        throw new Error(data.message || 'Error al actualizar');
      }
    } catch (error) {
      console.error('Error al actualizar trámite:', error);
      setNotificaciones(prev => [...prev, {
        tipo: 'error',
        titulo: 'Error',
        descripcion: error.message || 'No se pudo actualizar el trámite'
      }]);
    }
  };

  const handleSelectTramite = (tramite) => {
    setTramiteSeleccionado(tramite);
    setNuevoEstado(tramite.estado);
    setShowDetail(true);
    console.log('Trámite seleccionado:', tramite);
  };

  const MenuItem = ({ icon: Icon, label, vista, count }) => (
    <button
      onClick={() => setVistaActual(vista)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group hover:shadow-lg ${
        vistaActual === vista
          ? 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg'
          : 'text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 to-white'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={20} className={`transition-colors duration-300 ${vistaActual === vista ? 'text-white' : 'text-blue-600 group-hover:text-blue-700'}`} />
        <span className="font-medium">{label}</span>
      </div>
      {count !== undefined && (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
          vistaActual === vista
            ? 'bg-white/20 text-white'
            : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  if (loading && tramites.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4 shadow-lg"></div>
          <p className="text-gray-600 text-lg font-semibold">Cargando datos desde el backend...</p>
          <p className="text-gray-400 text-sm mt-2">Conectando con PostgreSQL</p>
        </div>
      </div>
    );
  }

  const tramitesPendientes = tramites.filter(t => t.estado === 'pendiente' || t.estado === 'en_revision').length;
  const tramitesAltaPrioridad = tramites.filter(t => (t.prioridad || t.prioridad_ml || 0) >= 80).length;
  const tramitesEnRiesgo = tramites.filter(t => {
    const riesgo = t.riesgo?.nivel || t.riesgo_ml;
    return riesgo === 'alto';
  }).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-blue-100/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-3 rounded-xl shadow-lg animate-pulse">
              <LayoutDashboard size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">Sistema de Gestión Municipal</h1>
              <p className="text-sm text-gray-600">Municipalidad Provincial de Yau</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Plus size={18} />
              Nuevo Trámite
            </button>

            {notificaciones.length > 0 && (
              <button className="relative p-3 text-gray-600 hover:bg-blue-50 rounded-xl transition-colors duration-300 shadow-sm hover:shadow-md">
                <Bell size={24} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center animate-bounce">
                  {notificaciones.length}
                </span>
              </button>
            )}
            
            <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-xl border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-700">Backend Conectado</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-12 gap-8">
          <aside className="col-span-12 lg:col-span-3">
            <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-6 space-y-4 sticky top-8 overflow-y-auto max-h-[calc(100vh-200px)]">
              <MenuItem icon={LayoutDashboard} label="Dashboard" vista="dashboard" />
              <MenuItem icon={FileText} label="Trámites" vista="tramites" count={tramites.length} />
              <MenuItem icon={Bell} label="Alertas ML" vista="alertas" count={notificaciones.length} />
              
              <div className="pt-6 mt-6 border-t border-blue-100">
                <div className="text-xs text-gray-600 mb-3 px-2 font-semibold uppercase tracking-wider">Estadísticas en Tiempo Real</div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between px-3 py-2 bg-yellow-50 rounded-lg">
                    <span className="text-gray-600">Pendientes:</span>
                    <span className="font-bold text-yellow-700">{tramitesPendientes}</span>
                  </div>
                  <div className="flex justify-between px-3 py-2 bg-red-50 rounded-lg">
                    <span className="text-gray-600">Alta Prioridad:</span>
                    <span className="font-bold text-red-700">{tramitesAltaPrioridad}</span>
                  </div>
                  <div className="flex justify-between px-3 py-2 bg-orange-50 rounded-lg">
                    <span className="text-gray-600">En Riesgo Alto:</span>
                    <span className="font-bold text-orange-700">{tramitesEnRiesgo}</span>
                  </div>
                </div>
                
                <button
                  onClick={procesarTramitesML}
                  className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl text-sm font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Reprocesar con ML
                </button>
              </div>
            </div>
          </aside>

          <main className="col-span-12 lg:col-span-9 space-y-6">
            {notificaciones.length > 0 && vistaActual !== 'alertas' && (
              <div className="space-y-3 animate-fade-in">
                {notificaciones.slice(0, 2).map((notif, idx) => (
                  <div key={idx} className={`p-5 rounded-xl shadow-md border-l-4 transition-all duration-300 hover:shadow-lg ${
                    notif.tipo === 'urgente' ? 'bg-red-50/80 border-red-500 backdrop-blur-sm' :
                    notif.tipo === 'alerta' ? 'bg-yellow-50/80 border-yellow-500 backdrop-blur-sm' :
                    'bg-blue-50/80 border-blue-500 backdrop-blur-sm'
                  }`}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-full ${
                        notif.tipo === 'urgente' ? 'bg-red-100' :
                        notif.tipo === 'alerta' ? 'bg-yellow-100' :
                        'bg-blue-100'
                      }`}>
                        <Bell className={
                          notif.tipo === 'urgente' ? 'text-red-600' :
                          notif.tipo === 'alerta' ? 'text-yellow-600' :
                          'text-blue-600'
                        } size={20} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{notif.titulo}</h4>
                        <p className="text-sm text-gray-600 mt-1">{notif.descripcion}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {vistaActual === 'dashboard' && <Dashboard tramites={tramites} metricas={datosMetricas} />}

            {vistaActual === 'tramites' && <TramitesList tramites={tramites} onSelectTramite={handleSelectTramite} />}

            {vistaActual === 'alertas' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-8">
                  <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-3">
                    <Bell className="text-blue-600" size={32} />
                    Alertas y Recomendaciones ML
                  </h2>
                  <p className="text-gray-600 text-lg">Sistema de alertas inteligente basado en machine learning</p>
                </div>

                {notificaciones.length > 0 ? (
                  <div className="space-y-4">
                    {notificaciones.map((notif, idx) => (
                      <div key={idx} className={`bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-6 border-l-4 transition-all duration-300 hover:shadow-xl ${
                        notif.tipo === 'urgente' ? 'border-red-500' :
                        notif.tipo === 'alerta' ? 'border-yellow-500' :
                        'border-blue-500'
                      }`}>
                        <div className="flex items-start gap-4">
                          <div className={`p-4 rounded-xl shadow-md ${
                            notif.tipo === 'urgente' ? 'bg-red-100' :
                            notif.tipo === 'alerta' ? 'bg-yellow-100' :
                            'bg-blue-100'
                          }`}>
                            <Bell className={
                              notif.tipo === 'urgente' ? 'text-red-600' :
                              notif.tipo === 'alerta' ? 'text-yellow-600' :
                              'text-blue-600'
                            } size={24} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-xl font-bold text-gray-900">{notif.titulo}</h3>
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                notif.tipo === 'urgente' ? 'bg-red-200 text-red-800' :
                                notif.tipo === 'alerta' ? 'bg-yellow-200 text-yellow-800' :
                                'bg-blue-200 text-blue-800'
                              }`}>
                                {notif.tipo.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-gray-700 text-lg">{notif.descripcion}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-16 text-center animate-fade-in">
                    <Bell className="mx-auto text-gray-400 mb-6" size={64} />
                    <h3 className="text-2xl font-bold text-gray-800 mb-3">No hay alertas activas</h3>
                    <p className="text-gray-600 text-lg">El sistema está funcionando correctamente</p>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {showForm && (
        <TramiteForm
          tiposTramite={tiposTramite}
          onSubmit={crearTramite}
          onClose={() => setShowForm(false)}
          loading={formLoading}
        />
      )}

      {showDetail && _tramiteSeleccionado && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-200/50">
            <div className="sticky top-0 bg-white/100 border-b border-gray-200/50 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Edit className="text-blue-600" size={24} />
                Editar Trámite: {_tramiteSeleccionado.codigo || _tramiteSeleccionado.id}
              </h2>
              <button
                onClick={() => {
                  setShowDetail(false);
                  setNuevoEstado('');
                  setComentarios('');
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <p className="text-lg font-semibold text-gray-900">{_tramiteSeleccionado.tipo || _tramiteSeleccionado.tipo_nombre}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ciudadano</label>
                  <p className="text-lg font-semibold text-gray-900">{_tramiteSeleccionado.ciudadano || _tramiteSeleccionado.ciudadano_nombre} (DNI: {_tramiteSeleccionado.dni})</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad ML</label>
                  <p className={`text-lg font-bold ${(_tramiteSeleccionado.prioridad || _tramiteSeleccionado.prioridad_ml || 0) >= 80 ? 'text-red-600' : 'text-green-600'}`}>
                    {(_tramiteSeleccionado.prioridad || _tramiteSeleccionado.prioridad_ml || 0)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Riesgo</label>
                  <p className={`text-lg font-semibold ${(_tramiteSeleccionado.riesgo?.nivel || _tramiteSeleccionado.riesgo_ml) === 'alto' ? 'text-red-600' : 'text-yellow-600'}`}>
                    {(_tramiteSeleccionado.riesgo?.nivel || _tramiteSeleccionado.riesgo_ml) || 'Bajo'}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado Actual</label>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    _tramiteSeleccionado.estado === 'aprobado' ? 'bg-green-100 text-green-800' :
                    _tramiteSeleccionado.estado === 'rechazado' ? 'bg-red-100 text-red-800' :
                    _tramiteSeleccionado.estado === 'observado' ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {_tramiteSeleccionado.estado?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nuevo Estado *</label>
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value)}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_revision">En Revisión</option>
                  <option value="observado">Observado</option>
                  <option value="aprobado">Aprobado</option>
                  <option value="rechazado">Rechazado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comentarios / Observaciones</label>
                <textarea
                  value={comentarios}
                  onChange={(e) => setComentarios(e.target.value)}
                  rows={3}
                  placeholder="Agrega comentarios para el cambio de estado (opcional)..."
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowDetail(false);
                    setNuevoEstado('');
                    setComentarios('');
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => updateTramiteEstado(nuevoEstado, comentarios)}
                  disabled={!nuevoEstado}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {nuevoEstado === 'aprobado' ? <CheckCircle size={18} /> : nuevoEstado === 'rechazado' ? <XCircle size={18} /> : <AlertCircle size={18} />}
                  Actualizar Estado
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;