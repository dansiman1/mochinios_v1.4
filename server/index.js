import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());
app.use(express.json());

// Ruta de prueba para asegurar que el servidor funciona
app.get('/', (req, res) => {
  res.send('Servidor activo 🚀');
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
