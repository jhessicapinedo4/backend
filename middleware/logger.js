const morgan = require('morgan');
const fs = require('fs');
const path = require('path');


// Crear carpeta de logs si no existe
const logDirectory = path.join(__dirname, '../logs');
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory);
}

// Crear stream de escritura para logs
const accessLogStream = fs.createWriteStream(
  path.join(__dirname, '../logs/access.log'),
  { flags: 'a' }
);

// Formato personalizado para Morgan
morgan.token('body', (req) => {
  return JSON.stringify(req.body);
});

morgan.token('params', (req) => {
  return JSON.stringify(req.params);
});

const logger = morgan(
  ':method :url :status :res[content-length] - :response-time ms :body :params',
  { 
    stream: accessLogStream,
    skip: (req, res) => process.env.NODE_ENV === 'test'
  }
);

const consoleLogger = morgan(
  ':method :url :status :res[content-length] - :response-time ms'
);

module.exports = {
  logger,
  consoleLogger
};