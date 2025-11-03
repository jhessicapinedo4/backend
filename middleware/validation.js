// middleware/validation.js
const Joi = require('joi');

const productValidation = {
  create: Joi.object({
    name: Joi.string().min(2).max(255).required().messages({
      'string.empty': 'El nombre del producto es requerido',
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 255 caracteres'
    }),
    description: Joi.string().min(10).max(2000).required().messages({
      'string.empty': 'La descripción es requerida',
      'string.min': 'La descripción debe tener al menos 10 caracteres'
    }),
    price: Joi.number().precision(2).min(0.01).required().messages({
      'number.base': 'El precio debe ser un número válido',
      'number.min': 'El precio debe ser mayor a 0'
    }),
    stock: Joi.number().integer().min(0).required().messages({
      'number.base': 'El stock debe ser un número entero',
      'number.min': 'El stock no puede ser negativo'
    }),
    // Aceptamos category_id (numérico) o category (por compat)
    category_id: Joi.number().integer().min(1).optional(),
    category: Joi.string().min(2).max(100).optional(),
    image_url: Joi.string().uri().optional()
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(255),
    description: Joi.string().min(10).max(2000),
    price: Joi.number().precision(2).min(0.01),
    stock: Joi.number().integer().min(0),
    category_id: Joi.number().integer().min(1),
    category: Joi.string().min(2).max(100),
    is_active: Joi.boolean(),
    image_url: Joi.string().uri()
  })
};

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Error de validación',
        errors: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};

module.exports = {
  productValidation,
  validate
};
