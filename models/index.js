const sequelize = require('../config/database');
const Product = require('./product');
const Category = require('./category');

const models = {
  Product,
  Category
};

// 🧠 Asociaciones
Category.hasMany(Product, {
  foreignKey: 'category_id',
  as: 'products'
});

Product.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category'
});

// Sincronizar modelos
const syncModels = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a MySQL establecida correctamente.');

    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true }); // actualiza estructura sin borrar datos
      console.log('✅ Modelos sincronizados con la base de datos.');
    }
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:', error);
    process.exit(1);
  }
};

module.exports = {
  ...models,
  sequelize,
  syncModels
};
