const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'catalogo.json');
const ANIO_ACTUAL = new Date().getFullYear();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Helpers de archivo ----------
async function leerCatalogo() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    if (e.code === 'ENOENT') {
      await fs.writeFile(DATA_PATH, '[]');
      return [];
    }
    throw e;
  }
}

async function escribirCatalogo(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

// ---------- Validación ----------
// parcial=false (POST): titulo, autor y anio son obligatorios.
// parcial=true (PUT): solo se validan los campos presentes en el body.
function validarLibro(body, { parcial = false } = {}) {
  const errores = [];
  const datos = {};

  if (!parcial || body.titulo !== undefined) {
    if (typeof body.titulo !== 'string' || body.titulo.trim() === '') {
      errores.push("El campo 'titulo' es obligatorio y debe ser un texto no vacío");
    } else {
      datos.titulo = body.titulo.trim();
    }
  }

  if (!parcial || body.autor !== undefined) {
    if (typeof body.autor !== 'string' || body.autor.trim() === '') {
      errores.push("El campo 'autor' es obligatorio y debe ser un texto no vacío");
    } else {
      datos.autor = body.autor.trim();
    }
  }

  if (!parcial || body.anio !== undefined) {
    const anioNum = Number(body.anio);
    if (!Number.isInteger(anioNum) || anioNum <= 0 || anioNum > ANIO_ACTUAL) {
      errores.push(`El campo 'anio' debe ser un entero válido entre 1 y ${ANIO_ACTUAL}`);
    } else {
      datos.anio = anioNum;
    }
  }

  if (parcial && Object.keys(datos).length === 0 && errores.length === 0) {
    errores.push("Debe enviar al menos un campo válido para actualizar (titulo, autor o anio)");
  }

  return { errores, datos };
}

function parsearId(idParam) {
  const id = Number(idParam);
  return Number.isInteger(id) ? id : null;
}

// ---------- Rutas ----------

// GET /libros
app.get('/libros', async (_req, res) => {
  const libros = await leerCatalogo();
  res.status(200).json({ ok: true, data: libros });
});

// POST /libros  { titulo, autor, anio }
app.post('/libros', async (req, res) => {
  const { errores, datos } = validarLibro(req.body, { parcial: false });
  if (errores.length > 0) {
    return res.status(400).json({ ok: false, mensaje: errores.join('; ') });
  }

  const libros = await leerCatalogo();
  const nuevoId = Math.max(0, ...libros.map((l) => l.id)) + 1;
  const nuevo = { id: nuevoId, ...datos };
  libros.push(nuevo);
  await escribirCatalogo(libros);
  res.status(201).json({ ok: true, data: nuevo });
});

// PUT /libros/:id
app.put('/libros/:id', async (req, res) => {
  const id = parsearId(req.params.id);
  if (id === null) {
    return res.status(400).json({ ok: false, mensaje: 'El id debe ser un número entero' });
  }

  const { errores, datos } = validarLibro(req.body, { parcial: true });
  if (errores.length > 0) {
    return res.status(400).json({ ok: false, mensaje: errores.join('; ') });
  }

  const libros = await leerCatalogo();
  const idx = libros.findIndex((l) => l.id === id);
  if (idx === -1) {
    return res.status(404).json({ ok: false, mensaje: `No existe un libro con id ${id}` });
  }

  libros[idx] = { ...libros[idx], ...datos };
  await escribirCatalogo(libros);
  res.status(200).json({ ok: true, data: libros[idx] });
});

// DELETE /libros/:id
app.delete('/libros/:id', async (req, res) => {
  const id = parsearId(req.params.id);
  if (id === null) {
    return res.status(400).json({ ok: false, mensaje: 'El id debe ser un número entero' });
  }

  const libros = await leerCatalogo();
  const idx = libros.findIndex((l) => l.id === id);
  if (idx === -1) {
    return res.status(404).json({ ok: false, mensaje: `No existe un libro con id ${id}` });
  }

  const [eliminado] = libros.splice(idx, 1);
  await escribirCatalogo(libros);
  res.status(200).json({ ok: true, data: eliminado });
});

app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));
