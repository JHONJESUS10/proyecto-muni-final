// routes/ml.js
const express = require('express');
const router = express.Router();
const db = require('../config/database');

function calcularPrioridad(tramite) {
  let score = 0;
  const criticidadScore = { 'alta': 30, 'media': 20, 'baja': 10 };
  score += criticidadScore[tramite.criticidad] || 10;
  const diasTranscurridos = tramite.tiempo_transcurrido || 0;
  const tiempoScore = Math.min(25, (diasTranscurridos / tramite.tiempo_esperado) * 25);
  score += tiempoScore;
  score += tramite.documentos_completos ? 20 : 0;
  score += tramite.urgente ? 15 : 0;
  const estadoScore = { 'pendiente': 10, 'en_revision': 7, 'observado': 5, 'aprobado': 0, 'rechazado': 0 };
  score += estadoScore[tramite.estado] || 0;
  return Math.round(Math.min(100, score));
}

function clasificarRiesgo(tramite) {
  const diasTranscurridos = tramite.tiempo_transcurrido || 0;
  const tiempoEsperado = tramite.tiempo_esperado || 10;
  if (diasTranscurridos > tiempoEsperado * 1.5) return 'alto';
  if (diasTranscurridos > tiempoEsperado) return 'medio';
  return 'bajo';
}

router.post('/procesar-tramites', async (req, res) => {
  let client;
  try {
    client = await db.pool.connect();  // ← AHORA FUNCIONA
    await client.query('BEGIN');

    const result = await client.query(`
      SELECT t.id, t.estado, t.documentos_completos, t.urgente,
             tt.criticidad, tt.tiempo_promedio as tiempo_esperado,
             EXTRACT(DAY FROM (CURRENT_TIMESTAMP - t.fecha_creacion)) as tiempo_transcurrido
      FROM tramites t
      JOIN tipos_tramite tt ON t.tipo_id = tt.id
      WHERE t.estado NOT IN ('aprobado', 'rechazado')
    `);

    let procesados = 0;
    for (const tramite of result.rows) {
      const prioridad = calcularPrioridad(tramite);
      const riesgo = clasificarRiesgo(tramite);
      const tiempoEstimado = Math.round(tramite.tiempo_esperado * (tramite.documentos_completos ? 1 : 1.5) * (tramite.urgente ? 0.7 : 1));

      await client.query(
        'UPDATE tramites SET prioridad_ml = $1, riesgo_ml = $2, tiempo_estimado_ml = $3 WHERE id = $4',
        [prioridad, riesgo, tiempoEstimado, tramite.id]
      );
      procesados++;
    }

    await client.query('COMMIT');
    console.log(`ML: ${procesados} trámites procesados`); // ← VERÁS ESTO EN CONSOLA

    res.json({
      success: true,
      message: `${procesados} trámites procesados con ML`,
      procesados
    });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error en ML:', error.message); // ← VERÁS EL ERROR AQUÍ
    res.status(500).json({ success: false, error: error.message });
  } finally {
    if (client) client.release();
  }
});

router.get('/recomendaciones', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT tt.nombre, COUNT(*) as total,
             COUNT(*) FILTER (WHERE EXTRACT(DAY FROM (CURRENT_TIMESTAMP - t.fecha_creacion)) > tt.tiempo_promedio) as retrasados
      FROM tramites t
      JOIN tipos_tramite tt ON t.tipo_id = tt.id
      WHERE t.estado NOT IN ('aprobado', 'rechazado')
      GROUP BY tt.nombre, tt.tiempo_promedio
      HAVING COUNT(*) FILTER (WHERE EXTRACT(DAY FROM (CURRENT_TIMESTAMP - t.fecha_creacion)) > tt.tiempo_promedio) > 0
    `);

    const recomendaciones = [];
    for (const row of result.rows) {
      const porcentaje = Math.round((row.retrasados / row.total) * 100);
      if (porcentaje > 30) {
        recomendaciones.push({
          tipo: 'urgente',
          titulo: 'Cuello de botella detectado',
          descripcion: `El trámite "${row.nombre}" tiene ${porcentaje}% de retrasos.`
        });
      }
    }

    res.json({ success: true, data: recomendaciones });
  } catch (error) {
    console.error('Error en recomendaciones:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;