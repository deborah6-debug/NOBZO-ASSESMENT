const express = require('express');
const router = express.Router();
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all properties
 *     tags: [Properties]
 *     responses:
 *       200: { description: List of properties }
 *   post:
 *     summary: Create a property
 *     tags: [Properties]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               location: { type: string }
 *               image: { type: string }
 *     responses:
 *       201: { description: Property created }
 */
router.route('/').get(getProperties).post(protect, createProperty);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get property by ID
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Property details }
 *   put:
 *     summary: Update property
 *     tags: [Properties]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Property updated }
 *   delete:
 *     summary: Delete property
 *     tags: [Properties]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Property deleted }
 */
router.route('/:id').get(getPropertyById).put(protect, updateProperty).delete(protect, deleteProperty);

module.exports = router;