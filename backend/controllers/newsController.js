const News = require('../models/News');

// Obtener todas las noticias/publicaciones (público)
const getNews = async (req, res) => {
  try {
    const { type, status } = req.query;
    let query = { status: 'published' };

    if (type) query.type = type;
    if (status) query.status = status;

    const news = await News.find(query).sort({ createdAt: -1 });
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener una noticia por ID
const getNewsById = async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'Noticia no encontrada.' });
    }
    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Crear noticia/publicación (admin)
const createNews = async (req, res) => {
  try {
    const { title, content, type, status } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const news = await News.create({
      title,
      content,
      type: type || 'news',
      status: status || 'published',
      image
    });

    res.status(201).json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Actualizar noticia (admin)
const updateNews = async (req, res) => {
  try {
    const { title, content, type, status } = req.body;
    const updateData = { title, content, type, status };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const news = await News.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!news) {
      return res.status(404).json({ message: 'Noticia no encontrada.' });
    }

    res.json(news);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Eliminar noticia (admin)
const deleteNews = async (req, res) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'Noticia no encontrada.' });
    }
    res.json({ message: 'Noticia eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
};
