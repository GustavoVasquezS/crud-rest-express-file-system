const cuerpoTabla = document.getElementById('cuerpo-tabla');
const mensajeVacio = document.getElementById('mensaje-vacio');
const mensajeError = document.getElementById('mensaje-error');

function crearFila(libro) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${libro.id}</td>
    <td>${libro.titulo}</td>
    <td>${libro.autor}</td>
    <td>${libro.anio}</td>
    <td class="fila-acciones">
      <button type="button" class="editar">Editar</button>
      <button type="button" class="eliminar">Eliminar</button>
    </td>
  `;

  tr.querySelector('.editar').addEventListener('click', () => {
    window.location.href = `form.html?id=${libro.id}`;
  });

  tr.querySelector('.eliminar').addEventListener('click', () => eliminarLibro(libro.id));

  return tr;
}

async function cargarLibros() {
  mensajeError.textContent = '';
  try {
    const libros = await apiFetch('/libros');
    cuerpoTabla.innerHTML = '';
    mensajeVacio.hidden = libros.length > 0;
    libros.forEach((libro) => cuerpoTabla.appendChild(crearFila(libro)));
  } catch (error) {
    mensajeError.textContent = error.message;
  }
}

async function eliminarLibro(id) {
  if (!confirm('¿Eliminar este libro?')) return;
  mensajeError.textContent = '';
  try {
    await apiFetch(`/libros/${id}`, { method: 'DELETE' });
    cargarLibros();
  } catch (error) {
    mensajeError.textContent = error.message;
  }
}

cargarLibros();
