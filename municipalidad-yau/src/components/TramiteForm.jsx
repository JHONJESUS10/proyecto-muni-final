// src/components/TramiteForm.jsx - MEJORADO CON BACKDROP Y EFECTOS
import React, { useState } from 'react';
import { X, Save, AlertCircle, FileText, Users, Clock } from 'lucide-react';  // ← AGREGADO: Imports de íconos faltantes

const TramiteForm = ({ tiposTramite, onSubmit, onClose, loading }) => {
  const [formData, setFormData] = useState({
    tipo_id: '',
    ciudadano_dni: '',
    ciudadano_nombre: '',
    ciudadano_apellido_paterno: '',
    ciudadano_apellido_materno: '',
    ciudadano_email: '',
    ciudadano_telefono: '',
    documentos_completos: false,
    urgente: false,
    observaciones: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.tipo_id) newErrors.tipo_id = 'Seleccione un tipo de trámite';
    if (!formData.ciudadano_dni) newErrors.ciudadano_dni = 'DNI es requerido';
    if (formData.ciudadano_dni.length < 8) newErrors.ciudadano_dni = 'DNI debe tener 8 dígitos';
    if (!formData.ciudadano_nombre) newErrors.ciudadano_nombre = 'Nombre es requerido';
    if (!formData.ciudadano_apellido_paterno) newErrors.ciudadano_apellido_paterno = 'Apellido paterno es requerido';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto border border-gray-200/50">
        <div className="sticky top-0 bg-white/100 border-b border-gray-200/50 px-8 py-6 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FileText className="text-blue-600" size={32} />  {/* ← Ahora importado */}
            Nuevo Trámite
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-600 transition-all duration-300 p-2 rounded-full hover:bg-red-50"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Tipo de Trámite */}
          <div className="animate-fade-in delay-100">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Tipo de Trámite *
            </label>
            <select
              name="tipo_id"
              value={formData.tipo_id}
              onChange={handleChange}
              className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium ${
                errors.tipo_id ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <option value="">Seleccione un tipo</option>
              {tiposTramite.map(tipo => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre} - {tipo.tiempo_promedio} días (Criticidad: {tipo.criticidad})
                </option>
              ))}
            </select>
            {errors.tipo_id && (
              <p className="text-red-600 text-sm mt-2 flex items-center gap-2 font-medium">
                <AlertCircle size={16} /> {errors.tipo_id}
              </p>
            )}
          </div>

          {/* Datos del Ciudadano */}
          <div className="border-t pt-8 border-gray-200 animate-fade-in delay-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <Users className="text-blue-600" size={24} />  {/* ← Ahora importado */}
              Datos del Ciudadano
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  DNI *
                </label>
                <input
                  type="text"
                  name="ciudadano_dni"
                  value={formData.ciudadano_dni}
                  onChange={handleChange}
                  maxLength={8}
                  placeholder="12345678"
                  className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium ${
                    errors.ciudadano_dni ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
                {errors.ciudadano_dni && (
                  <p className="text-red-600 text-sm mt-2">{errors.ciudadano_dni}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Nombres *
                </label>
                <input
                  type="text"
                  name="ciudadano_nombre"
                  value={formData.ciudadano_nombre}
                  onChange={handleChange}
                  placeholder="Juan"
                  className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium ${
                    errors.ciudadano_nombre ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
                {errors.ciudadano_nombre && (
                  <p className="text-red-600 text-sm mt-2">{errors.ciudadano_nombre}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Apellido Paterno *
                </label>
                <input
                  type="text"
                  name="ciudadano_apellido_paterno"
                  value={formData.ciudadano_apellido_paterno}
                  onChange={handleChange}
                  placeholder="Pérez"
                  className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium ${
                    errors.ciudadano_apellido_paterno ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
                {errors.ciudadano_apellido_paterno && (
                  <p className="text-red-600 text-sm mt-2">{errors.ciudadano_apellido_paterno}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Apellido Materno
                </label>
                <input
                  type="text"
                  name="ciudadano_apellido_materno"
                  value={formData.ciudadano_apellido_materno}
                  onChange={handleChange}
                  placeholder="García"
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Email
                </label>
                <input
                  type="email"
                  name="ciudadano_email"
                  value={formData.ciudadano_email}
                  onChange={handleChange}
                  placeholder="correo@ejemplo.com"
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Teléfono
                </label>
                <input
                  type="tel"
                  name="ciudadano_telefono"
                  value={formData.ciudadano_telefono}
                  onChange={handleChange}
                  placeholder="987654321"
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Estado del Trámite */}
          <div className="border-t pt-8 border-gray-200 space-y-6 animate-fade-in delay-300">
            <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Clock className="text-amber-600" size={24} />  {/* ← Ahora importado */}
              Estado del Trámite
            </h3>
            
            <div className="flex items-center gap-8 p-4 bg-gray-50 rounded-xl">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-white transition-colors">
                <input
                  type="checkbox"
                  name="documentos_completos"
                  checked={formData.documentos_completos}
                  onChange={handleChange}
                  className="w-6 h-6 text-blue-600 rounded-lg focus:ring-4 focus:ring-blue-500/20 border-2 border-gray-300"
                />
                <span className="text-base font-medium text-gray-700">Documentos completos</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-white transition-colors">
                <input
                  type="checkbox"
                  name="urgente"
                  checked={formData.urgente}
                  onChange={handleChange}
                  className="w-6 h-6 text-red-600 rounded-lg focus:ring-4 focus:ring-red-500/20 border-2 border-gray-300"
                />
                <span className="text-base font-medium text-gray-700">Marcar como urgente</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Observaciones
              </label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChange}
                rows={4}
                placeholder="Ingrese observaciones adicionales..."
                className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 font-medium resize-none"
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-4 border-t pt-8 animate-fade-in delay-400">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300 font-semibold hover:shadow-md"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 flex items-center gap-3 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Crear Trámite
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TramiteForm;