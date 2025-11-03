const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const sequelize = require('./config/database'); 

const { syncModels } = require('./models');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middleware/errorHandler');
const { logger, consoleLogger } = require('./middleware/logger');
const categoryRoutes = require('./routes/categoryRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de seguridad
app.use(helmet());
app.use(cors());

// Middleware de logging
app.use(consoleLogger);
app.use(logger);

// Middleware para parsing JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/categorias', categoryRoutes);

app.use('/api/products', productRoutes);

// Ruta de salud
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '🚀 API de Pastelería funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🎂 Bienvenido a la API de Ecommerce de Pastelería',
    version: '1.0.0',
    endpoints: {
      products: '/api/products'
    }
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Middleware de manejo de errores
app.use(errorHandler);

// Inicializar servidor
const startServer = async () => {
  try {
    // Sincronizar modelos con la base de datos
    await syncModels();
    
    app.listen(PORT, () => {
      console.log(`🎯 Servidor corriendo en puerto ${PORT}`);
      console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`🛍️  API Products: http://localhost:${PORT}/api/products`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};



//verificar conexion
(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Conexión correcta con Aiven MySQL!");
  } catch (error) {
    console.error("❌ Error de conexión:", error);
  }
})();

startServer();

module.exports = app;
