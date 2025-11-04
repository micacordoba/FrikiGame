document.addEventListener('DOMContentLoaded', () => {

    // --- LÓGICA PARA AGREGAR PRODUCTOS (index.html) ---
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    if (botonesAgregar.length > 0) {
        botonesAgregar.forEach(boton => {
            boton.addEventListener('click', agregarProductoAlCarrito);
        });
    }

    // --- LÓGICA PARA PÁGINA DE CARRITO (shopping.html) ---
    const listaCarrito = document.querySelector('#lista-carrito');
    if (listaCarrito) {
        mostrarCarrito();
        listaCarrito.addEventListener('click', manejarEventoCarrito);
        const btnVaciar = document.querySelector('#btn-vaciar-carrito');
        btnVaciar.addEventListener('click', vaciarCarrito);
    }

    // --- NUEVO: LÓGICA PARA PÁGINA DE CHECKOUT (checkout.html) ---
    const formularioCheckout = document.querySelector('#formulario-checkout');
    if (formularioCheckout) {
        mostrarResumenCheckout();
        formularioCheckout.addEventListener('submit', finalizarCompra);
    }
    // --- FIN LÓGICA CHECKOUT ---

    // Actualiza el contador en CUALQUIER página
    actualizarContadorCarrito();
});


// --- FUNCIONES DE PÁGINA CHECKOUT ---

/**
 * Muestra el resumen de productos en la página de checkout.
 */
function mostrarResumenCheckout() {
    const carrito = obtenerCarritoDeStorage();
    const resumenLista = document.querySelector('#checkout-resumen');
    const totalElement = document.querySelector('#checkout-total');
    const checkoutVacioMsg = document.querySelector('#checkout-vacio');
    const checkoutContenedor = document.querySelector('#checkout-contenedor');

    resumenLista.innerHTML = ''; // Limpia el resumen

    // Si el carrito está vacío, muestra mensaje y oculta formulario
    if (carrito.length === 0) {
        checkoutVacioMsg.style.display = 'block';
        checkoutContenedor.style.display = 'none';
        return;
    } else {
        checkoutVacioMsg.style.display = 'none';
        checkoutContenedor.style.display = 'flex'; // 'flex' para que funcione el .row
    }

    let totalGeneral = 0;

    carrito.forEach(producto => {
        const { nombre, precio, cantidad } = producto;
        const subtotal = precio * cantidad;
        totalGeneral += subtotal;

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between lh-sm';
        li.innerHTML = `
            <div>
                <h6 class="my-0">${nombre} (x${cantidad})</h6>
            </div>
            <span class="text-muted">$${formatearNumero(subtotal)}</span>
        `;
        resumenLista.appendChild(li);
    });

    // Muestra el total
    totalElement.textContent = `$${formatearNumero(totalGeneral)}`;
}

/**
 * Valida el formulario y finaliza la compra.
 */
function finalizarCompra(e) {
    e.preventDefault(); // Evita el envío real del formulario

    const form = e.target;
    
    // Validación de Bootstrap
    if (!form.checkValidity()) {
        e.stopPropagation();
        form.classList.add('was-validated'); // Muestra errores de validación
        return; // No continúa si el formulario es inválido
    }

    // Si el formulario es válido...
    
    // 1. (Opcional) Obtener datos del formulario
    const nombre = document.querySelector('#checkout-nombre').value;
    
    // 2. Mostrar mensaje de éxito
    alert(`¡Gracias por tu compra, ${nombre}! \nTu pedido ha sido procesado.`);

    // 3. Vaciar el carrito de localStorage
    localStorage.removeItem('carrito');

    // 4. Redirigir a la página de inicio después de 2 segundos
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}


// --- FUNCIONES DE PÁGINA CARRITO (shopping.html) ---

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
    if (producto) producto.cantidad++;
    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
}

function disminuirCantidad(id) {
    let carrito = obtenerCarritoDeStorage();
    const producto = carrito.find(item => item.id === id);
    if (producto && producto.cantidad > 1) {
        producto.cantidad--;
    } else if (producto && producto.cantidad === 1) {
        eliminarProducto(id, false); // false = no preguntar de nuevo
        return;
    }
    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
}

function eliminarProducto(id, preguntar = true) { // Añadido 'preguntar'
    const confirmacion = preguntar ? confirm('¿Estás seguro?') : true;

    if (confirmacion) {
        let carrito = obtenerCarritoDeStorage();
        carrito = carrito.filter(item => item.id !== id);
        guardarCarritoEnStorage(carrito);
        mostrarCarrito();
    }
}

function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar todo el carrito?')) {
        localStorage.removeItem('carrito');
        mostrarCarrito();
    }
}

function mostrarCarrito() {
    const carrito = obtenerCarritoDeStorage();
    const tbody = document.querySelector('#lista-carrito');
    const totalElement = document.querySelector('#total-carrito');
    const carritoVacioMsg = document.querySelector('#carrito-vacio');
    const carritoTotalCont = document.querySelector('#carrito-total-contenedor');
    
    tbody.innerHTML = '';

    if (carrito.length === 0) {
        carritoVacioMsg.style.display = 'block';
        carritoTotalCont.style.display = 'none';
        actualizarContadorCarrito();
        return;
    } else {
        carritoVacioMsg.style.display = 'none';
        carritoTotalCont.style.display = 'flex';
    }

    let totalGeneral = 0;
    carrito.forEach(producto => {
        const { id, nombre, precio, imagen, cantidad } = producto;
        const subtotal = precio * cantidad;
        totalGeneral += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><img src="${imagen}" width="100" alt="${nombre}"></td>
            <td>${nombre}</td>
            <td>$${formatearNumero(precio)}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-outline-secondary btn-disminuir" data-id="${id}"><i class="fa-solid fa-minus" style="pointer-events: none;"></i></button>
                <span class="mx-2 fw-bold">${cantidad}</span>
                <button class="btn btn-sm btn-outline-secondary btn-aumentar" data-id="${id}"><i class="fa-solid fa-plus" style="pointer-events: none;"></i></button>
            </td>
            <td>$${formatearNumero(subtotal)}</td>
            <td><button class="btn btn-danger btn-sm btn-eliminar-producto" data-id="${id}"><i class="fa-solid fa-trash" style="pointer-events: none;"></i></button></td>
        `;
        tbody.appendChild(fila);
    });

    totalElement.textContent = `Total: $${formatearNumero(totalGeneral)}`;
    actualizarContadorCarrito();
}


// --- FUNCIÓN DE PÁGINA TIENDA (index.html) ---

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
    const productoExistente = carrito.find(item => item.id === producto.id);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push(producto);
    }

    guardarCarritoEnStorage(carrito);
    alert('¡Producto agregado al carrito!');
    actualizarContadorCarrito();
}


// --- FUNCIONES AUXILIARES GLOBALES (Helpers) ---

function obtenerCarritoDeStorage() {
    const carritoStorage = localStorage.getItem('carrito');
    return carritoStorage ? JSON.parse(carritoStorage) : [];
}

function guardarCarritoEnStorage(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function formatearNumero(numero) {
    return new Intl.NumberFormat('es-ES').format(numero);
}

function actualizarContadorCarrito() {
    const carrito = obtenerCarritoDeStorage();
    const contadorElemento = document.querySelector('#carrito-contador');

    if (contadorElemento) {
        const totalItems = carrito.reduce((total, producto) => total + producto.cantidad, 0);

        if (totalItems > 0) {
            contadorElemento.textContent = totalItems;
            contadorElemento.classList.remove('d-none');
        } else {
            contadorElemento.textContent = '0';
            contadorElemento.classList.add('d-none');
        }
    }
}