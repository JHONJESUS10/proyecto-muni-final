// src/utils/mlSimulator.js

export class MLSimulator {
  
  static calcularPrioridad(tramite) {
    let score = 0;
    
    const criticidadScore = {
      'alta': 30,
      'media': 20,
      'baja': 10
    };
    score += criticidadScore[tramite.criticidad] || 10;
    
    const diasTranscurridos = tramite.tiempoTranscurrido || tramite.tiempo_transcurrido || 0;
    const tiempoEsperado = tramite.tiempoEsperado || tramite.tiempo_esperado || 10;
    const tiempoScore = Math.min(25, (diasTranscurridos / tiempoEsperado) * 25);
    score += tiempoScore;
    
    score += tramite.documentosCompletos || tramite.documentos_completos ? 20 : 0;
    score += tramite.urgente ? 15 : 0;
    
    const estadoScore = {
      'pendiente': 10,
      'en_revision': 7,
      'observado': 5,
      'aprobado': 0,
      'rechazado': 0
    };
    score += estadoScore[tramite.estado] || 0;
    
    return Math.round(Math.min(100, score));
  }
  
  static predecirTiempoResolucion(tramite) {
    let tiempoBase = tramite.tiempoEsperado || tramite.tiempo_esperado || 10;
    
    if (!(tramite.documentosCompletos || tramite.documentos_completos)) {
      tiempoBase *= 1.5;
    }
    
    if (tramite.criticidad === 'alta') {
      tiempoBase *= 0.8;
    } else if (tramite.criticidad === 'baja') {
      tiempoBase *= 1.2;
    }
    
    if (tramite.urgente) {
      tiempoBase *= 0.7;
    }
    
    return Math.round(tiempoBase);
  }
  
  static clasificarRiesgo(tramite) {
    const prioridad = this.calcularPrioridad(tramite);
    const diasTranscurridos = tramite.tiempoTranscurrido || tramite.tiempo_transcurrido || 0;
    const tiempoEsperado = tramite.tiempoEsperado || tramite.tiempo_esperado || 10;
    
    if (diasTranscurridos > tiempoEsperado * 1.5) {
      return { nivel: 'alto', color: 'red', mensaje: 'Trámite con alto riesgo de atraso' };
    } else if (diasTranscurridos > tiempoEsperado) {
      return { nivel: 'medio', color: 'yellow', mensaje: 'Trámite en riesgo de atraso' };
    } else if (prioridad > 70) {
      return { nivel: 'medio', color: 'yellow', mensaje: 'Requiere atención prioritaria' };
    } else {
      return { nivel: 'bajo', color: 'green', mensaje: 'Trámite en tiempo normal' };
    }
  }
  
  static procesarLoteTramites(tramites) {
    return tramites.map(tramite => ({
      ...tramite,
      prioridad: tramite.prioridad_ml || this.calcularPrioridad(tramite),
      tiempoEstimado: tramite.tiempo_estimado_ml || this.predecirTiempoResolucion(tramite),
      riesgo: tramite.riesgo_ml ? { nivel: tramite.riesgo_ml } : this.clasificarRiesgo(tramite)
    })).sort((a, b) => b.prioridad - a.prioridad);
  }
  
  static analizarCuellosBottella(tramites) {
    const analisis = {
      tipoMasProblematico: null,
      estadoConMasRetrasos: null,
      promedioEsperaPorTipo: {}
    };
    
    const porTipo = {};
    tramites.forEach(t => {
      const tipo = t.tipo || t.tipo_nombre;
      if (!porTipo[tipo]) {
        porTipo[tipo] = { total: 0, retrasados: 0, tiempoTotal: 0 };
      }
      porTipo[tipo].total++;
      const tiempoTranscurrido = t.tiempoTranscurrido || t.tiempo_transcurrido || 0;
      const tiempoEsperado = t.tiempoEsperado || t.tiempo_esperado || 10;
      porTipo[tipo].tiempoTotal += tiempoTranscurrido;
      if (tiempoTranscurrido > tiempoEsperado) {
        porTipo[tipo].retrasados++;
      }
    });
    
    let maxRetrasos = 0;
    Object.entries(porTipo).forEach(([tipo, datos]) => {
      const porcentajeRetraso = (datos.retrasados / datos.total) * 100;
      analisis.promedioEsperaPorTipo[tipo] = Math.round(datos.tiempoTotal / datos.total);
      
      if (porcentajeRetraso > maxRetrasos) {
        maxRetrasos = porcentajeRetraso;
        analisis.tipoMasProblematico = {
          tipo,
          porcentajeRetraso: Math.round(porcentajeRetraso),
          totalTramites: datos.total
        };
      }
    });
    
    return analisis;
  }
  
  static generarRecomendaciones(tramites) {
    const recomendaciones = [];
    const analisis = this.analizarCuellosBottella(tramites);
    
    if (analisis.tipoMasProblematico && analisis.tipoMasProblematico.porcentajeRetraso > 30) {
      recomendaciones.push({
        tipo: 'urgente',
        titulo: 'Cuello de botella detectado',
        descripcion: `El trámite "${analisis.tipoMasProblematico.tipo}" tiene ${analisis.tipoMasProblematico.porcentajeRetraso}% de retrasos. Considere asignar más recursos.`
      });
    }
    
    const tramitesUrgentes = tramites.filter(t => t.prioridad > 80 && t.estado === 'pendiente');
    if (tramitesUrgentes.length > 5) {
      recomendaciones.push({
        tipo: 'alerta',
        titulo: 'Múltiples trámites urgentes',
        descripcion: `Hay ${tramitesUrgentes.length} trámites de alta prioridad pendientes de atención.`
      });
    }
    
    const sinDocumentos = tramites.filter(t => !(t.documentosCompletos || t.documentos_completos)).length;
    if (sinDocumentos > tramites.length * 0.3) {
      recomendaciones.push({
        tipo: 'info',
        titulo: 'Documentación incompleta',
        descripcion: `${sinDocumentos} trámites tienen documentación incompleta. Envíe notificaciones a los ciudadanos.`
      });
    }
    
    return recomendaciones;
  }
}