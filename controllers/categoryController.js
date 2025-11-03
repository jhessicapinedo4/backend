const { Category } = require('../models');

const categoryController = {
  async getAll(req, res, next) {
    try {
      const categories = await Category.findAll({
        where: { is_active: true },
        order: [['created_at', 'DESC']]
      });
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const category = await Category.findByPk(id);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { name, description } = req.body;
      const category = await Category.create({ name, description });
      res.status(201).json({
        success: true,
        message: 'Categoría creada exitosamente',
        data: category
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, description, is_active } = req.body;

      const category = await Category.findByPk(id);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }

      await category.update({ name, description, is_active });
      res.json({
        success: true,
        message: 'Categoría actualizada correctamente',
        data: category
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const category = await Category.findByPk(id);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }

      await category.update({ is_active: false });
      res.json({
        success: true,
        message: 'Categoría eliminada correctamente'
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = categoryController;
