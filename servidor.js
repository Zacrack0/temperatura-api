const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite'
});

const Data = sequelize.define('Data', {
  temperature: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  humidity: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.NOW
  }
});

sequelize.sync();

const app = express();
app.use(express.json());

//   Agregar dato (usando GET como pide la práctica)
app.get('/api/add', async (req, res) => {
  try {
    const { temperature, humidity } = req.query;
    
    if (!temperature || !humidity) {
      return res.status(400).json({ error: 'Faltan temperature o humidity' });
    }

    const newData = await Data.create({
      temperature: parseFloat(temperature),
      humidity: parseFloat(humidity)
    });

    res.json(newData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//   Todos los registros
app.get('/api/all', async (req, res) => {
  const all = await Data.findAll();
  res.json(all);
});

//   Últimos 10 (más recientes primero)
app.get('/api/last10', async (req, res) => {
  const last10 = await Data.findAll({
    limit: 10,
    order: [['createdAt', 'DESC']]
  });
  res.json(last10);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});

// Ruta raíz 
app.get('/', (req, res) => {
  res.json({
    message: "API de Registro de Temperatura y Humedad",
    endpoints: {
      agregar: "GET /api/add?temperature=XX&humidity=YY",
      todos:   "GET /api/all",
      ultimos: "GET /api/last10"
    }
  });
});

///http://localhost:3000/api/add?temperature=25&humidity=60/// por si se me olvida la ruta 