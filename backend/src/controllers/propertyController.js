const { pool } = require('../config/db');

exports.getProperties = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM properties ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM properties WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Property not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Invalid property ID' });
  }
};

exports.createProperty = async (req, res) => {
  try {
    const { title, description, price, location, image } = req.body;
    if (!title || !description || price === undefined || !location || !image) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const result = await pool.query(
      `INSERT INTO properties (title, description, price, location, image, created_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description, price, location, image, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const find = await pool.query('SELECT * FROM properties WHERE id = $1', [req.params.id]);
    if (find.rows.length === 0) return res.status(404).json({ message: 'Property not found' });

    if (find.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this property' });
    }

    const { title, description, price, location, image } = req.body;
    const result = await pool.query(
      `UPDATE properties SET title = $1, description = $2, price = $3, location = $4, image = $5
       WHERE id = $6 RETURNING *`,
      [
        title || find.rows[0].title,
        description || find.rows[0].description,
        price !== undefined ? price : find.rows[0].price,
        location || find.rows[0].location,
        image || find.rows[0].image,
        req.params.id
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const find = await pool.query('SELECT * FROM properties WHERE id = $1', [req.params.id]);
    if (find.rows.length === 0) return res.status(404).json({ message: 'Property not found' });

    if (find.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    await pool.query('DELETE FROM properties WHERE id = $1', [req.params.id]);
    res.json({ message: 'Property removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};