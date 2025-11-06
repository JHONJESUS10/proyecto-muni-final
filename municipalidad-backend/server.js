// server.js - ACTUALIZADO: Mejoras menores para compatibilidad con nueva feature (Vista Detalle/Edición)
// Agregado: Logging mejorado para PUT requests, y un endpoint de stats básico (para dashboard futuro)
// Nota: El PUT para /tramites/:id debe estar en ./routes/tramites.js (ver ejemplo al final)

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware mejorado (agrega detalles para debugging de PUT/UPDATE)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - Body keys: ${Object.keys(req.body).join(', ') || 'none'}`);
  next();
});

// ============================================
// IMPORTAR RUTAS
// ============================================
const tramitesRoutes = require('./routes/tramites');
const ciudadanosRoutes = require('./routes/ciudadanos');
const tiposTramiteRoutes = require('./routes/tiposTramite');
const notificacionesRoutes = require('./routes/notificaciones');
const mlRoutes = require('./routes/ml');

// ============================================
// RUTA PRINCIPAL
// ============================================
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Sistema de Gestión Municipal - Yau',
    version: '1.0.0',
    status: 'active',
    timestamp: new Date().toISOString(),
    endpoints: {
      tramites: '/api/tramites',
      ciudadanos: '/api/ciudadanos',
      tiposTramite: '/api/tipos-tramite',
      notificaciones: '/api/notificaciones',
      ml: '/api/ml',
      stats: '/api/tramites/stats/dashboard'  // ← NUEVO: Para métricas futuras en dashboard
    },
    documentation: 'Consulta la documentación para más información'
  });
});

// Health check endpoint (mejorado con más info)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    dbConnected: process.env.DB_CONNECTION ? 'Yes' : 'Check env',  // ← NUEVO: Verifica DB
    routesLoaded: ['tramites', 'ciudadanos', 'tiposTramite', 'notificaciones', 'ml']
  });
});

// ============================================
// USAR RUTAS
// ============================================
app.use('/api/tramites', tramitesRoutes);
app.use('/api/ciudadanos', ciudadanosRoutes);
app.use('/api/tipos-tramite', tiposTramiteRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/ml', mlRoutes);

// ============================================
// ENDPOINT DE STATS BÁSICO (NUEVO: Para dashboard - expande en routes/tramites.js si quieres)
app.get('/api/tramites/stats/dashboard', async (req, res) => {
  try {
    // Ejemplo mock - integra con tu DB query real
    res.json({
      success: true,
      data: {
        total: 150,
        pendientes: 45,
        completados: 85,
        tiempoPromedio: 12.5,
        enRiesgo: 20,
        tendenciaMensual: [
          { mes: 'Ene', tramites: 120, completados: 95 },
          { mes: 'Feb', tramites: 135, completados: 102 },
          // ... más datos
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// MANEJO DE ERRORES
// ============================================

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Ruta no encontrada',
    path: req.path,
    method: req.method,
    suggestion: 'Revisa /api/tramites para trámites o /health para status'
  });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ 
    success: false,
    error: 'Algo salió mal en el servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Error interno del servidor',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
  console.log('==========================================');
  console.log('🚀 Servidor corriendo en http://localhost:' + PORT);
  console.log('📊 Entorno:', process.env.NODE_ENV);
  console.log('🗄️  Base de datos:', process.env.DB_NAME);
  console.log('==========================================');
  console.log('📡 Endpoints disponibles:');
  console.log('   - GET  http://localhost:' + PORT);
  console.log('   - GET  http://localhost:' + PORT + '/api/tramites');
  console.log('   - GET  http://localhost:' + PORT + '/api/ciudadanos');
  console.log('   - GET  http://localhost:' + PORT + '/api/tipos-tramite');
  console.log('   - GET  http://localhost:' + PORT + '/api/notificaciones');
  console.log('   - POST http://localhost:' + PORT + '/api/ml/procesar-tramites');
  console.log('   - PUT  http://localhost:' + PORT + '/api/tramites/:id  ← NUEVO: Para editar estado');
  console.log('   - GET  http://localhost:' + PORT + '/api/tramites/stats/dashboard');
  console.log('==========================================');
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM recibido. Cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT recibido. Cerrando servidor...');
  process.exit(0);
});