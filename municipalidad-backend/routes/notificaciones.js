const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT n.*, t.codigo as tramite_codigo 
      FROM notificaciones n
      JOIN tramites t ON n.tramite_id = t.id
      WHERE n.leida = false
      ORDER BY n.created_at DESC
      LIMIT 50
    `);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.patch('/:id/marcar-leida', async (req, res) => {
  try {
    await db.query('UPDATE notificaciones SET leida = true WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Notificación marcada como leída' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;