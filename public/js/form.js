const parametros = new URLSearchParams(window.location.search);
const idEdicion = parametros.get('id');

const tituloPagina = document.getElementById('titulo-pagina');
const subtituloPagina = document.getElementById('subtitulo-pagina');
const form = document.getElementById('form-libro');
const campoTitulo = document.getElementById('titulo');
const campoAutor = document.getElementById('autor');
const campoAnio = document.getElementById('anio');
const mensajeError = document.getElementById('mensaje-error');

if (idEdicion) {
  tituloPagina.textContent = 'Libro — Editar';
  subtituloPagina.textContent = `PUT /libros/${idEdicion}`;
  precargarLibro(idEdicion);
}

async function precargarLibro(id) {
  try {
    const libros = await apiFetch('/libros');
    const libro = libros.find((l) => String(l.id) === String(id));
    if (!libro) {
      mensajeError.textContent = `No existe un libro con id ${id}`;
      return;
    }
    campoTitulo.value = libro.titulo;
    campoAutor.value = libro.autor;
    campoAnio.value = libro.anio;
  } catch (error) {
    mensajeError.textContent = error.message;
  }
}

function validarEnCliente(titulo, autor, anio) {
  if (!titulo) return "El campo 'titulo' es obligatorio";
  if (!autor) return "El campo 'autor' es obligatorio";
  if (!Number.isInteger(anio)) return "El campo 'anio' debe ser un entero válido";
  return null;
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = '';

  const titulo = campoTitulo.value.trim();
  const autor = campoAutor.value.trim();
  const anio = Number(campoAnio.value);

  const errorCliente = validarEnCliente(titulo, autor, anio);
  if (errorCliente) {
    mensajeError.textContent = errorCliente;
    return;
  }

  const cuerpo = { titulo, autor, anio };

  try {
    if (idEdicion) {
      await apiFetch(`/libros/${idEdicion}`, {
        method: 'PUT',
        body: JSON.stringify(cuerpo),
      });
    } else {
      await apiFetch('/libros', {
        method: 'POST',
        body: JSON.stringify(cuerpo),
      });
    }
    window.location.href = 'libros.html';
  } catch (error) {
    mensajeError.textContent = error.message;
  }
});
