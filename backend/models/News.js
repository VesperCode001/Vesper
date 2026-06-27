const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['news', 'post'],
    default: 'news'
  },
  status: {
    type: String,
    enum: ['published', 'draft'],
    default: 'published'
  }
}, { timestamps: true });

module.exports = mongoose.model('News', newsSchema);
