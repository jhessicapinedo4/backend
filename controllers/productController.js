// controllers/productController.js
const { Product, Category } = require('../models');
const imageService = require('../services/imageService');

const productController = {
  // GET /api/products
  async getAllProducts(req, res, next) {
    try {
      const { category_id, category, page = 1, limit = 10 } = req.query;
      const whereClause = { is_active: true };

      if (category_id) {
        whereClause.category_id = parseInt(category_id);
      } else if (category) {
        // if backend previously stored category name (compat), try that
        whereClause['$Category.name$'] = category;
      }

      const offset = (page - 1) * limit;

      const products = await Product.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']],
        include: [{
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }]
      });

      res.json({
        success: true,
        data: products.rows,
        pagination: {
          total: products.count,
          page: parseInt(page),
          pages: Math.ceil(products.count / limit),
          limit: parseInt(limit)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/products/:id
  async getProductById(req, res, next) {
    try {
      const { id } = req.params;
      const product = await Product.findOne({
        where: { id, is_active: true },
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
      });

      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/products
  async createProduct(req, res, next) {
    try {
      const { name, description, price, stock, category_id, category, image_url } = req.body;

      // Si envían category_id, verificar que exista la categoría
      let finalCategoryId = null;
      if (category_id) {
        const cat = await Category.findByPk(category_id);
        if (!cat) {
          return res.status(400).json({ success: false, message: 'Categoría inválida (category_id no existe)' });
        }
        finalCategoryId = cat.id;
      } else if (category) {
        // buscar por nombre y usar su id (compatibilidad)
        const cat = await Category.findOne({ where: { name: category } });
        if (cat) finalCategoryId = cat.id;
      } else {
        return res.status(400).json({ success: false, message: 'category_id es requerido' });
      }

      // Si no proporcionaron image_url, obtener una imagen externa
      let finalImageUrl = image_url;
      if (!finalImageUrl) {
        finalImageUrl = await imageService.getProductImage();
      }

      const newProduct = await Product.create({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        category_id: finalCategoryId,
        image_url: finalImageUrl
      });

      // Traer producto con categoria incluida
      const created = await Product.findByPk(newProduct.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
      });

      res.status(201).json({
        success: true,
        message: 'Producto creado exitosamente',
        data: created
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/products/:id
  async updateProduct(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Si actualizan category_id, verificar existencias
      if (updateData.category_id) {
        const cat = await Category.findByPk(updateData.category_id);
        if (!cat) {
          return res.status(400).json({ success: false, message: 'Categoría inválida (category_id no existe)' });
        }
      }

      const product = await Product.findByPk(id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      await product.update(updateData);

      const updated = await Product.findByPk(id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
      });

      res.json({
        success: true,
        message: 'Producto actualizado exitosamente',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/products/:id (soft delete)
  async deleteProduct(req, res, next) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }
      await product.update({ is_active: false });
      res.json({ success: true, message: 'Producto eliminado exitosamente' });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = productController;
