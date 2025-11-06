const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM ciudadanos ORDER BY created_at DESC');
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:dni', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM ciudadanos WHERE dni = $1', [req.params.dni]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Ciudadano no encontrado' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;