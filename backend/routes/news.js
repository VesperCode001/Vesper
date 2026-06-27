const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');

// Rutas públicas
router.get('/', getNews);
router.get('/:id', getNewsById);

// Rutas protegidas (admin)
router.post('/', authMiddleware, adminMiddleware, upload.single('image'), createNews);
router.put('/:id', authMiddleware, adminMiddleware, upload.single('image'), updateNews);
router.delete('/:id', authMiddleware, adminMiddleware, deleteNews);

module.exports = router;
