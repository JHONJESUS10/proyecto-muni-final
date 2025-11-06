// routes/tramites.js - FINAL FIXED: Syntax clean, logging in PUT, no typos in queries
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener todos los trámites
router.get('/', async (req, res) => {
  try {
    const { estado, criticidad, limit = 100, offset = 0 } = req.query;
    
    let query = `
      SELECT 
        t.*,
        tt.nombre as tipo_nombre,
        tt.criticidad,
        tt.tiempo_promedio as tiempo_esperado,
        c.dni,
        CONCAT(c.nombre, ' ', c.apellido_paterno, ' ', c.apellido_materno) as ciudadano,
        EXTRACT(DAY FROM (CURRENT_TIMESTAMP - t.fecha_creacion)) as tiempo_transcurrido
      FROM tramites t
      JOIN tipos_tramite tt ON t.tipo_id = tt.id
      JOIN ciudadanos c ON t.ciudadano_id = c.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    if (estado) {
      query += ` AND t.estado = $${paramCount}`;
      params.push(estado);
      paramCount++;
    }

    if (criticidad) {
      query += ` AND tt.criticidad = $${paramCount}`;
      params.push(criticidad);
      paramCount++;
    }

    query += ` ORDER BY t.prioridad_ml DESC, t.fecha_creacion DESC`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await db.query(query, params);
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener trámites:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener trámites',
      message: error.message 
    });
  }
});

// Obtener trámite por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        t.*,
        tt.nombre as tipo_nombre,
        tt.criticidad,
        tt.tiempo_promedio as tiempo_esperado,
        tt.descripcion as tipo_descripcion,
        c.dni,
        c.email,
        c.telefono,
        CONCAT(c.nombre, ' ', c.apellido_paterno, ' ', c.apellido_materno) as ciudadano,
        EXTRACT(DAY FROM (CURRENT_TIMESTAMP - t.fecha_creacion)) as tiempo_transcurrido
      FROM tramites t
      JOIN tipos_tramite tt ON t.tipo_id = tt.id
      JOIN ciudadanos c ON t.ciudadano_id = c.id
      WHERE t.id = $1
    `;
    
    const result = await db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Trámite no encontrado' 
      });
    }

    const historialQuery = `
      SELECT * FROM historial_tramites 
      WHERE tramite_id = $1 
      ORDER BY created_at DESC
    `;
    const historial = await db.query(historialQuery, [id]);

    res.json({
      success: true,
      data: {
        ...result.rows[0],
        historial: historial.rows
      }
    });
  } catch (error) {
    console.error('Error al obtener trámite:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener trámite',
      message: error.message 
    });
  }
});

// Crear nuevo trámite
router.post('/', async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const {
      tipo_id,
      ciudadano_dni,
      ciudadano_nombre,
      ciudadano_apellido_paterno,
      ciudadano_apellido_materno,
      ciudadano_email,
      ciudadano_telefono,
      documentos_completos = false,
      urgente = false,
      observaciones = ''
    } = req.body;

    let ciudadanoResult = await client.query(
      'SELECT id FROM ciudadanos WHERE dni = $1',
      [ciudadano_dni]
    );

    let ciudadano_id;
    if (ciudadanoResult.rows.length === 0) {
      const insertCiudadano = await client.query(
        `INSERT INTO ciudadanos (dni, nombre, apellido_paterno, apellido_materno, email, telefono)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [ciudadano_dni, ciudadano_nombre, ciudadano_apellido_paterno, 
         ciudadano_apellido_materno, ciudadano_email, ciudadano_telefono]
      );
      ciudadano_id = insertCiudadano.rows[0].id;
    } else {
      ciudadano_id = ciudadanoResult.rows[0].id;
    }

    const codigoResult = await client.query(
      'SELECT COUNT(*) as count FROM tramites WHERE EXTRACT(YEAR FROM fecha_creacion) = EXTRACT(YEAR FROM CURRENT_DATE)'
    );
    const count = parseInt(codigoResult.rows[0].count) + 1;
    const codigo = `TRM-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;

    const insertTramite = await client.query(
      `INSERT INTO tramites 
       (codigo, tipo_id, ciudadano_id, documentos_completos, urgente, observaciones)
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [codigo, tipo_id, ciudadano_id, documentos_completos, urgente, observaciones]
    );

    const tramite = insertTramite.rows[0];

    await client.query(
      `INSERT INTO historial_tramites (tramite_id, estado_nuevo, comentario)
       VALUES ($1, $2, $3)`,
      [tramite.id, 'pendiente', 'Trámite creado']
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Trámite creado exitosamente',
      data: tramite
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear trámite:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al crear trámite',
      message: error.message 
    });
  } finally {
    client.release();
  }
});

// PUT para actualizar trámite completo (estado + comentarios)
router.put('/:id', async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { estado, comentarios = '' } = req.body;

    console.log('PUT /tramites/:id - ID recibido:', id, 'Body:', req.body);  // Debug

    if (!estado) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        success: false, 
        message: 'Estado requerido para actualización' 
      });
    }

    const current = await client.query(
      'SELECT estado FROM tramites WHERE id = $1',
      [id]
    );

    if (current.rows.length === 0) {
      await client.query('ROLLBACK');
      console.log('PUT: No encontrado ID:', id);  // Debug
      return res.status(404).json({ 
        success: false, 
        error: 'Trámite no encontrado' 
      });
    }

    console.log('PUT: Estado anterior:', current.rows[0].estado);  // Debug
    const estado_anterior = current.rows[0].estado;

    const updateResult = await client.query(
      `UPDATE tramites 
       SET estado = $1, observaciones = $2, fecha_actualizacion = CURRENT_TIMESTAMP
       WHERE id = $3 
       RETURNING *`,
      [estado, comentarios, id]
    );

    console.log('PUT: Rows updated:', updateResult.rowCount);  // Debug

    await client.query(
      `INSERT INTO historial_tramites (tramite_id, estado_anterior, estado_nuevo, comentario)
       VALUES ($1, $2, $3, $4)`,
      [id, estado_anterior, estado, comentarios]
    );

    if (estado === 'aprobado') {
      await client.query(
        'UPDATE tramites SET fecha_resolucion = CURRENT_TIMESTAMP WHERE id = $1',
        [id]
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Trámite actualizado exitosamente',
      data: updateResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar trámite:', error);  // Debug
    res.status(500).json({ 
      success: false, 
      error: 'Error al actualizar trámite',
      message: error.message 
    });
  } finally {
    client.release();
  }
});

// PATCH para /:id/estado (mantenido)
router.patch('/:id/estado', async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { estado, observaciones = '' } = req.body;

    const current = await client.query(
      'SELECT estado FROM tramites WHERE id = $1',
      [id]
    );

    if (current.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ 
        success: false, 
        error: 'Trámite no encontrado' 
      });
    }

    const estado_anterior = current.rows[0].estado;

    const updateResult = await client.query(
      `UPDATE tramites 
       SET estado = $1, observaciones = $2, fecha_actualizacion = CURRENT_TIMESTAMP
       WHERE id = $3 
       RETURNING *`,
      [estado, observaciones, id]
    );

    await client.query(
      `INSERT INTO historial_tramites (tramite_id, estado_anterior, estado_nuevo, comentario)
       VALUES ($1, $2, $3, $4)`,
      [id, estado_anterior, estado, observaciones]
    );

    if (estado === 'aprobado') {
      await client.query(
        'UPDATE tramites SET fecha_resolucion = CURRENT_TIMESTAMP WHERE id = $1',
        [id]
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Estado actualizado exitosamente',
      data: updateResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al actualizar estado',
      message: error.message 
    });
  } finally {
    client.release();
  }
});

// Obtener estadísticas
router.get('/stats/dashboard', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM vista_estadisticas');
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al obtener estadísticas',
      message: error.message 
    });
  }
});

module.exports = router;