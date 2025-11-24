// Espera a que todo el contenido del DOM esté cargado
document.addEventListener('DOMContentLoaded', () => { 

    // 1. SI ESTAMOS EN EL CATÁLOGO (index.html)
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    botonesAgregar.forEach(boton => boton.addEventListener('click', agregarProductoAlCarrito));

    // 2. SI ESTAMOS EN EL CARRITO (shopping.html)
    const listaCarrito = document.querySelector('#lista-carrito'); 
    if (listaCarrito) {
        mostrarCarrito(); // Renderizar productos al entrar
        
        // Delegación de eventos (click en eliminar, sumar, restar)
        listaCarrito.addEventListener('click', manejarEventoCarrito);
        
        const btnVaciar = document.querySelector('#btn-vaciar-carrito');
        if (btnVaciar) btnVaciar.addEventListener('click', vaciarCarrito);

        // [NUEVO] Botón que reemplaza al checkout
        const btnFinalizar = document.querySelector('#btn-finalizar');
        if (btnFinalizar) btnFinalizar.addEventListener('click', finalizarCompraSimple);
    }

    // 4. GLOBAL: Actualizar el numerito del menú
    actualizarContadorCarrito();
});

//  BLOQUE A: LÓGICA DE TIENDA Y CARRITO
//  Funciones para agregar, mostrar y manipular productos.

function agregarProductoAlCarrito(e) {
    e.preventDefault(); 
    const boton = e.target;
    
    const producto = {
        id: boton.dataset.id,
        nombre: boton.dataset.nombre,
        precio: parseFloat(boton.dataset.precio),
        imagen: boton.dataset.imagen,
        cantidad: 1
    };

    let carrito = obtenerCarritoDeStorage();
    const existente = carrito.find(item => item.id === producto.id);

    // Si existe sumamos cantidad, si no, lo agregamos (Ternario)
    existente ? existente.cantidad++ : carrito.push(producto);

    guardarCarritoEnStorage(carrito);
    alert('¡Producto agregado al carrito!');
    actualizarContadorCarrito();
}

/**
 * Renderiza la tabla de productos dentro de shopping.html
 */
function mostrarCarrito() {
    const carrito = obtenerCarritoDeStorage();
    const tbody = document.querySelector('#lista-carrito');
    const totalElement = document.querySelector('#total-carrito');
    const carritoVacioMsg = document.querySelector('#carrito-vacio');
    const carritoTotalCont = document.querySelector('#carrito-total-contenedor');
    
    tbody.innerHTML = ''; 

    const estaVacio = carrito.length === 0;

    // Manejo de visibilidad si está vacío
    carritoVacioMsg.style.display = estaVacio ? 'block' : 'none';
    carritoTotalCont.style.display = estaVacio ? 'none' : 'flex';

    // Si está vacío, reseteamos el total a $0 y salimos
    if (estaVacio) {
        totalElement.textContent = 'Total: $0';
        actualizarContadorCarrito();
        return; 
    }

    let totalGeneral = 0;

    // Recorremos el carrito para dibujar la tabla
    carrito.forEach(prod => {
        const subtotal = prod.precio * prod.cantidad;
        totalGeneral += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><img src="${prod.imagen}" width="100" alt="${prod.nombre}"></td>
            <td>${prod.nombre}</td>
            <td>$${formatearNumero(prod.precio)}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-outline-secondary btn-disminuir" data-id="${prod.id}"><i class="fa-solid fa-minus pe-none"></i></button>
                <span class="mx-2 fw-bold">${prod.cantidad}</span>
                <button class="btn btn-sm btn-outline-secondary btn-aumentar" data-id="${prod.id}"><i class="fa-solid fa-plus pe-none"></i></button>
            </td>
            <td>$${formatearNumero(subtotal)}</td>
            <td>
                <button class="btn btn-danger btn-sm btn-eliminar-producto" data-id="${prod.id}"><i class="fa-solid fa-trash pe-none"></i></button>
            </td>
        `;
        tbody.appendChild(fila);
    });

    totalElement.textContent = `Total: $${formatearNumero(totalGeneral)}`;
    actualizarContadorCarrito();
}

/**
 * Centralizador de eventos (Clicks en la tabla)
 */
function manejarEventoCarrito(e) {
    const boton = e.target.closest('button'); 
    if (!boton) return; 
    
    const id = boton.dataset.id;

    if (boton.classList.contains('btn-aumentar')) aumentarCantidad(id);
    else if (boton.classList.contains('btn-disminuir')) disminuirCantidad(id);
    else if (boton.classList.contains('btn-eliminar-producto')) eliminarProducto(id);
}

function aumentarCantidad(id) {
    let carrito = obtenerCarritoDeStorage();
    const producto = carrito.find(item => item.id === id);
    if (producto) {
        producto.cantidad++;
        guardarCarritoEnStorage(carrito);
        mostrarCarrito();
    }
}

function disminuirCantidad(id) {
    let carrito = obtenerCarritoDeStorage();
    const producto = carrito.find(item => item.id === id);
    if (producto) {
        // Si es mayor a 1 restamos, si es 1 borramos sin preguntar
        producto.cantidad > 1 ? producto.cantidad-- : eliminarProducto(id, false);
        guardarCarritoEnStorage(carrito);
        mostrarCarrito();
    }
}

function eliminarProducto(id, preguntar = true) {
    if (preguntar && !confirm('¿Estás seguro?')) return;

    let carrito = obtenerCarritoDeStorage();
    carrito = carrito.filter(item => item.id !== id);
    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
}

function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar todo el carrito?')) {
        localStorage.removeItem('carrito');
        mostrarCarrito(); // Al llamar esto, ahora el total se pondrá en $0
    }
}

/**
 * Finalizar compra: Alerta + Vaciar carrito + Reset Total
 */
function finalizarCompraSimple() {
    if (obtenerCarritoDeStorage().length === 0) return alert("Tu carrito está vacío.");

    alert("Gracias por su compra, pronto lo contactaremos para coordinar el envío");
    localStorage.removeItem('carrito');
    mostrarCarrito(); // Al llamar esto, ahora el total se pondrá en $0
}

// ==============================================================================
//  HERRAMIENTAS COMPARTIDAS (Helpers)
// ==============================================================================

function obtenerCarritoDeStorage() {
    return JSON.parse(localStorage.getItem('carrito')) || [];
}

function guardarCarritoEnStorage(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function formatearNumero(n) {
    return new Intl.NumberFormat('es-ES').format(n);
}

function actualizarContadorCarrito() {
    const contador = document.querySelector('#carrito-contador');
    if (!contador) return;

    const total = obtenerCarritoDeStorage().reduce((acc, prod) => acc + prod.cantidad, 0);
    
    contador.textContent = total;
    contador.classList.toggle('d-none', total === 0);
}
