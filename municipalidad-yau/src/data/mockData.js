// src/data/mockData.js

export const tiposTramite = [
  { id: 1, nombre: "Licencia de Funcionamiento", criticidad: "alta", tiempoPromedio: 15 },
  { id: 2, nombre: "Certificado de Zonificación", criticidad: "media", tiempoPromedio: 10 },
  { id: 3, nombre: "Permiso de Construcción", criticidad: "alta", tiempoPromedio: 20 },
  { id: 4, nombre: "Declaración Jurada", criticidad: "baja", tiempoPromedio: 5 },
  { id: 5, nombre: "Certificado de Compatibilidad", criticidad: "media", tiempoPromedio: 12 },
  { id: 6, nombre: "Licencia de Anuncios", criticidad: "baja", tiempoPromedio: 7 },
  { id: 7, nombre: "Certificado de Defensa Civil", criticidad: "alta", tiempoPromedio: 18 },
];

export const estadosTramite = {
  PENDIENTE: 'pendiente',
  EN_REVISION: 'en_revision',
  OBSERVADO: 'observado',
  APROBADO: 'aprobado',
  RECHAZADO: 'rechazado'
};

export const generarTramitesHistoricos = (cantidad = 50) => {
  const tramites = [];
  const fechaActual = new Date();
  
  for (let i = 0; i < cantidad; i++) {
    const tipo = tiposTramite[Math.floor(Math.random() * tiposTramite.length)];
    const diasAtras = Math.floor(Math.random() * 90);
    const fechaCreacion = new Date(fechaActual);
    fechaCreacion.setDate(fechaCreacion.getDate() - diasAtras);
    
    const completado = diasAtras > 5 ? Math.random() > 0.3 : false;
    let estado = estadosTramite.PENDIENTE;
    
    if (completado) {
      const random = Math.random();
      if (random > 0.8) estado = estadosTramite.APROBADO;
      else if (random > 0.6) estado = estadosTramite.RECHAZADO;
      else if (random > 0.3) estado = estadosTramite.EN_REVISION;
      else estado = estadosTramite.OBSERVADO;
    } else {
      const random = Math.random();
      if (random > 0.5) estado = estadosTramite.EN_REVISION;
      else estado = estadosTramite.PENDIENTE;
    }
    
    const documentosCompletos = Math.random() > 0.3;
    const urgente = tipo.criticidad === 'alta' && Math.random() > 0.5;
    
    tramites.push({
      id: `TRM-${String(i + 1).padStart(4, '0')}`,
      tipo: tipo.nombre,
      tipoId: tipo.id,
      ciudadano: `Ciudadano ${i + 1}`,
      dni: `${10000000 + i}`,
      estado,
      fechaCreacion: fechaCreacion.toISOString(),
      fechaActualizacion: new Date().toISOString(),
      criticidad: tipo.criticidad,
      documentosCompletos,
      urgente,
      tiempoEsperado: tipo.tiempoPromedio,
      tiempoTranscurrido: Math.floor((fechaActual - fechaCreacion) / (1000 * 60 * 60 * 24)),
      prioridad: 0,
      observaciones: documentosCompletos ? '' : 'Faltan documentos adjuntos'
    });
  }
  
  return tramites;
};

export const datosMetricas = {
  tramitesTotales: 150,
  tramitesPendientes: 45,
  tramitesCompletados: 85,
  tiempoPromedioAtencion: 12.5,
  satisfaccionCiudadana: 78,
  tendenciaMensual: [
    { mes: 'Ene', tramites: 120, completados: 95 },
    { mes: 'Feb', tramites: 135, completados: 102 },
    { mes: 'Mar', tramites: 150, completados: 110 },
    { mes: 'Abr', tramites: 142, completados: 108 },
    { mes: 'May', tramites: 160, completados: 125 },
    { mes: 'Jun', tramites: 155, completados: 120 },
  ]
};