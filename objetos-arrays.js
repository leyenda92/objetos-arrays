// Sistema de gestion de biblioteca extendido

const libros = [
  { id: 1, titulo: "JavaScript: The Good Parts", autor: "Douglas Crockford", genero: "Programacion", disponible: true, vecesPrestar: 5 },
  { id: 2, titulo: "Clean Code", autor: "Robert C. Martin", genero: "Programacion", disponible: false, vecesPrestar: 8 },
  { id: 3, titulo: "The Pragmatic Programmer", autor: "Andrew Hunt", genero: "Programacion", disponible: true, vecesPrestar: 3 },
  { id: 4, titulo: "1984", autor: "George Orwell", genero: "Ficcion", disponible: true, vecesPrestar: 12 },
  { id: 5, titulo: "To Kill a Mockingbird", autor: "Harper Lee", genero: "Ficcion", disponible: false, vecesPrestar: 7 }
];

const usuarios = [];
const prestamos = [];

const biblioteca = {
  registrarUsuario(nombre, email) {
    const usuario = {
      id: usuarios.length + 1,
      nombre,
      email,
      historial: [],
      multasPendientes: 0
    };
    usuarios.push(usuario);
    console.log(`Usuario registrado: ${nombre} (ID: ${usuario.id})`);
    return usuario.id;
  },

  buscarAvanzada({ titulo, autor, genero, disponible }) {
    return libros.filter(libro => {
      if (titulo && !libro.titulo.toLowerCase().includes(titulo.toLowerCase())) return false;
      if (autor && !libro.autor.toLowerCase().includes(autor.toLowerCase())) return false;
      if (genero && libro.genero !== genero) return false;
      if (disponible !== undefined && libro.disponible !== disponible) return false;
      return true;
    });
  },

  prestarLibro(usuarioId, libroId) {
    const usuario = usuarios.find(u => u.id === usuarioId);
    const libro = libros.find(l => l.id === libroId);

    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };
    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (!libro.disponible) return { exito: false, mensaje: "Libro no disponible" };
    if (usuario.multasPendientes > 0) {
      return { exito: false, mensaje: `Multas pendientes: $${usuario.multasPendientes}` };
    }
    const fechaDevolucion = new Date();
    fechaDevolucion.setDate(fechaDevolucion.getDate() + 14);

    const prestamo = {
      id: prestamos.length + 1,
      usuarioId,
      libroId,
      fechaPrestamo: new Date(),
      fechaDevolucion,
      devuelto: false
    };

    libro.disponible = false;
    libro.vecesPrestar++;
    prestamos.push(prestamo);
    usuario.historial.push(prestamo.id);

    return { 
      exito: true, 
      mensaje: `Libro "${libro.titulo}" prestado hasta ${fechaDevolucion.toLocaleDateString()}` 
    };
  },

  devolverLibro(prestamoId) {
    const prestamo = prestamos.find(p => p.id === prestamoId);
    if (!prestamo) return { exito: false, mensaje: "Prestamo no encontrado" };
    if (prestamo.devuelto) return { exito: false, mensaje: "Libro ya devuelto" };

    const libro = libros.find(l => l.id === prestamo.libroId);
    const usuario = usuarios.find(u => u.id === prestamo.usuarioId);
    const hoy = new Date();
    const diasRetraso = Math.max(0, Math.floor((hoy - prestamo.fechaDevolucion) / (1000 * 60 * 60 * 24)));
    const multa = diasRetraso * 2;

    prestamo.devuelto = true;
    libro.disponible = true;

    if (multa > 0) {
      usuario.multasPendientes += multa;
      return { 
        exito: true, 
        mensaje: `Libro devuelto. Multa por ${diasRetraso} dias de retraso: $${multa}` 
      };
    }

    return { exito: true, mensaje: `Libro "${libro.titulo}" devuelto a tiempo` };
  },

  pagarMulta(usuarioId, monto) {
    const usuario = usuarios.find(u => u.id === usuarioId);
    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };

    if (monto > usuario.multasPendientes) {
      return { exito: false, mensaje: "El monto excede la multa pendiente" };
    }

    usuario.multasPendientes -= monto;
    return { 
      exito: true, 
      mensaje: `Pago de $${monto} recibido. Multas pendientes: $${usuario.multasPendientes}` 
    };
  },

  obtenerHistorialUsuario(usuarioId) {
    const usuario = usuarios.find(u => u.id === usuarioId);
    if (!usuario) return [];

    return usuario.historial.map(prestamoId => {
      const prestamo = prestamos.find(p => p.id === prestamoId);
      const libro = libros.find(l => l.id === prestamo.libroId);
      return {
        libro: libro.titulo,
        fechaPrestamo: prestamo.fechaPrestamo.toLocaleDateString(),
        devuelto: prestamo.devuelto
      };
    });
  },

  librosMasPopulares() {
    return [...libros]
      .sort((a, b) => b.vecesPrestar - a.vecesPrestar)
      .slice(0, 3)
      .map(({ titulo, autor, vecesPrestar }) => ({ titulo, autor, vecesPrestar }));
  },

  estadisticasGenerales() {
    const totalLibros = libros.length;
    const disponibles = libros.filter(l => l.disponible).length;
    const prestamosActivos = prestamos.filter(p => !p.devuelto).length;
    const multasTotales = usuarios.reduce((sum, u) => sum + u.multasPendientes, 0);

    const porGenero = libros.reduce((acc, { genero, disponible }) => {
      if (!acc[genero]) acc[genero] = { total: 0, disponibles: 0 };
      acc[genero].total++;
      if (disponible) acc[genero].disponibles++;
      return acc;
    }, {});

    return {
      totalLibros,
      disponibles,
      prestamosActivos,
      multasTotales,
      porGenero
    };
  }
};

// Pruebas del sistema
console.log("=== SISTEMA DE BIBLIOTECA EXTENDIDO ===\n");
console.log("--- Registrando usuarios ---");
const usuario1 = biblioteca.registrarUsuario("Ana Garcia", "ana@email.com");
const usuario2 = biblioteca.registrarUsuario("Carlos Lopez", "carlos@email.com");
console.log("\n--- Busqueda avanzada ---");
const programacion = biblioteca.buscarAvanzada({ genero: "Programacion", disponible: true });
console.log("Libros de programacion disponibles:");
programacion.forEach(({ titulo, autor }) => console.log(`- ${titulo} (${autor})`));

console.log("\n--- Prestamos ---");
console.log(biblioteca.prestarLibro(usuario1, 1).mensaje);
console.log(biblioteca.prestarLibro(usuario1, 4).mensaje);
console.log(biblioteca.prestarLibro(usuario2, 3).mensaje);

console.log("\n--- Historial de usuario ---");
const historial = biblioteca.obtenerHistorialUsuario(usuario1);
console.log(`Historial de Ana Garcia:`);
historial.forEach(({ libro, fechaPrestamo, devuelto }) => {
  console.log(`- ${libro} (${fechaPrestamo}) ${devuelto ? "Devuelto" : "Activo"}`);
});

console.log("\n--- Libros mas populares ---");
const populares = biblioteca.librosMasPopulares();
populares.forEach(({ titulo, autor, vecesPrestar }, index) => {
  console.log(`${index + 1}. ${titulo} - ${vecesPrestar} prestamos`);
});

console.log("\n--- Estadisticas generales ---");
const stats = biblioteca.estadisticasGenerales();
console.log(`Total de libros: ${stats.totalLibros}`);
console.log(`Disponibles: ${stats.disponibles}`);
console.log(`Prestamos activos: ${stats.prestamosActivos}`);
console.log(`Multas pendientes: $${stats.multasTotales}`);
console.log("\nPor genero:");
Object.entries(stats.porGenero).forEach(([genero, data]) => {
  console.log(`  ${genero}: ${data.disponibles}/${data.total} disponibles`);
});
