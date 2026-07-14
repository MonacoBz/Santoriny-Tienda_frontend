let productos = [];
let carrito = [];
const divResultados = document.getElementById("resultadosBusqueda");
const metodoPago = document.getElementById("metodoPago");
let divPagoCon = document.getElementById("divPagaCon"); 
let divCambio = document.getElementById("cambio");
const btnRegistrar = document.getElementById("registrarVenta");

document.addEventListener("DOMContentLoaded", async ()=> {
    productos = await getData("http://localhost:8080/api/productos");
});

document.addEventListener('click', (evento) => {
    const buscador = document.getElementById('buscarProducto');
    const divResultados = document.getElementById('resultadosBusqueda');

    const clicDentroBuscador = buscador.contains(evento.target);
    const clicDentroResultados = divResultados.contains(evento.target);

    if (!clicDentroBuscador && !clicDentroResultados) {
        divResultados.style.display = 'none';
    }
});

document.getElementById("buscarProducto").addEventListener("input",(evento)=>pintaProductosBusqueda(evento));
document.getElementById("buscarProducto").addEventListener("click",(evento)=>pintaProductosBusqueda(evento));
btnRegistrar.addEventListener("click", async ()=>{
    if(!carrito.length){
        alert("No hay productos registrados");
        return;
    };
    const json = preparaJson();
    const response = await fetch("http://localhost:8080/api/ventas/crear",{
        method : "POST",
        headers : {
            "Content-Type": "application/json"
        },
        body : JSON.stringify(json)
    });

    if(response.ok){
        alert("¡Venta registrada con éxito en Santorini! 🎉");

        carrito = [];
        pintaProductos();

        if(document.getElementById("metodoPago")) document.getElementById("metodoPago").value = "";
        if(document.getElementById("divPagaCon")) document.getElementById("divPagaCon").innerHTML = "";
        if(document.getElementById("cambio")) document.getElementById("cambio").innerHTML = "";
    }
    else alert("Error en el servidor la ptm!!!!");
})


metodoPago.addEventListener("change", (event) => {
    divPagoCon = document.getElementById("divPagaCon");
    divCambio  = document.getElementById("cambio");

    if (event.target.value === "") {
        divPagoCon.innerHTML = ``;
        divCambio.innerHTML = ``;
        btnRegistrar.disabled = true;
        return;
    }
    
    else if(event.target.value === "efectivo"){divPagoCon.innerHTML = `
        <label for="pagaCon" class="form-label fw-bold">Paga con:</label>
        <div class="input-group">
            <span class="input-group-text">$</span>
            <input type="number" 
                   id="pagaCon" 
                   oninput="calculaCambio(this.value)" 
                   class="form-control form-control-lg" 
                   placeholder="0.00">
        </div>`;
        
    divCambio.innerHTML = `
        <div class="mt-2">
            <span class="fw-bold">Cambio:</span>
            <span class="fs-4 fw-bold text-primary" id="cambioVenta">$0.00</span>
        </div>`;
    }

    btnRegistrar.disabled = false;
});

async function getData(url) {
    return await fetch(url)
    .then(data => {
        if(!data.ok)throw new Error();
        return data.json();
    }).catch(Error => console.log(Error));
}

function pintaProductosBusqueda(evento){
    const textoBusqueda = evento.target.value.toLowerCase();
    divResultados.innerHTML = "";

    if(textoBusqueda == ""){
        divResultados.style.display = 'none';
        return;
    }

    const coincidencias = productos.filter(producto =>
        (producto.nombre.toLowerCase() + " " +producto.categoria.nombre.toLowerCase()).includes(textoBusqueda));
    
    if(coincidencias.length == 0){
        divResultados.style.display = 'none';
        return;
    }

    coincidencias.forEach(producto => {
        divResultados.innerHTML += `
            <button type="button" 
                    class="list-group-item list-group-item-action text-start"
                    onclick='agregarAlCarrito(${producto.id})'>
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${producto.nombre}</strong> 
                        <br>
                        <small class="text-muted">${producto.categoria.nombre}</small>
                    </div>
                    <span class="badge bg-primary rounded-pill">$${producto.precio_x_unidad.toFixed(2)}</span>
                </div>
            </button>
        `;
    });

    divResultados.style.display = 'block';
}

function agregarAlCarrito(id){
    const producto = productos.find(p => p.id === id);
    document.getElementById("buscarProducto").value = "";
    if (producto) {
        // 💡 Si el producto ya existe en el carrito, aumentamos su cantidad en lugar de duplicar la fila
        const existe = carrito.find(p => p.id === id);
        if (existe) {
            existe.cantidad = parseFloat(existe.cantidad) + 1;
            existe.ventaTotal = Number((existe.precio_x_unidad * existe.cantidad).toFixed(2));
        } else {
            carrito.push({ ...producto, cantidad: 1.000, ventaTotal: producto.precio_x_unidad });
        }
        pintaProductos();
    } else {
        console.error("No se encontró el producto con ID:", id);
    }
}

function pintaProductos(){
    let tBody = document.getElementById("tabla-producto");
    tBody.innerHTML = "";

    carrito.forEach((p,index) => {
        tBody.appendChild(obtenTrow(p,index));
    });

    divResultados.style.display = 'none';
    cambiaPrecio(); // Primero actualiza el total general en pantalla
    
    // 💡 SOLUCIÓN: Buscamos si existe el input "Paga con" y le pasamos su valor actual al cambio
    let inputPagaCon = document.getElementById("pagaCon");
    if(inputPagaCon) {
        calculaCambio(inputPagaCon.value);
    }
}

function obtenTrow(producto,index) {
    const tr = document.createElement("tr");
    
    const tdProducto = document.createElement("td");
    tdProducto.innerText = `${producto.nombre} ${producto.categoria.nombre}`;
    
    const tdPrecio = document.createElement("td");
    tdPrecio.innerText = `$${producto.precio_x_unidad.toFixed(2)}`;
    
    const tdUnidad = document.createElement("td");
    tdUnidad.innerHTML = `${producto.unidad.nombre}`;
    
    // 💡 Cambiado onChange por onchange (en minúsculas)
    const tdCantidad = document.createElement("td");
    tdCantidad.innerHTML = (producto.unidad.nombre == "Kg(s)")
        ? `<input id="cantidad-${index}" onchange="cambiarPorCantidad(${producto.id},${index},this.value)" type="number" class="form-control" value="${producto.cantidad}" min="0.001" step="0.001">`
        : `<input id="cantidad-${index}" type="number" onchange="cambiarPorCantidad(${producto.id},${index},this.value)" class="form-control form-control-sm" value="${producto.cantidad || 1}" min="1">`;
    
    const tdSubTotal = document.createElement("td");
    // 💡 Corregido la validación de deshabilitar: tu base de datos usa "pza(s)" en lugar de "pza"
    const modificable = (producto.unidad.nombre === "pza(s)") ? "disabled" : "";
    tdSubTotal.classList.add("fw-bold"); 
    tdSubTotal.innerHTML = `
    <div class="input-group input-group-sm" style="max-width: 100px;">
        <span class="input-group-text bg-light fw-bold">$</span>
        <input id="subTotal-${index}"
               type="number" 
               class="form-control fw-bold text-end" 
               value="${Number(producto.ventaTotal).toFixed(2)}" 
               step="0.50"
               min="0"
               ${modificable}
               onchange="cambiarPorImporte(${producto.id},${index},this.value)">
    </div>`;
    
    const tdAccion = document.createElement("td");
    tdAccion.innerHTML = `<button class="btn btn-outline-danger btn-sm" onclick='eliminarlDerCarrito(${producto.id})'><i class="bi bi-trash"></i></button>`;
    
    tr.appendChild(tdProducto);
    tr.appendChild(tdPrecio);
    tr.appendChild(tdUnidad);
    tr.appendChild(tdCantidad);
    tr.appendChild(tdSubTotal);
    tr.appendChild(tdAccion);
    
    return tr;
}

function eliminarlDerCarrito(id){
    carrito = carrito.filter(p => !(p.id === id));
    pintaProductos();   
}

function cambiarPorCantidad(id,indice,cantidad){
    const producto = carrito.find(p => p.id === id);
    let subtotal = document.getElementById(`subTotal-${indice}`);
    let totalNuevo = 0.0;
    
    let cantNum = parseFloat(cantidad);

    if(!cantidad || isNaN(cantNum) || cantNum <= 0){
        if(subtotal) subtotal.value = "0.00";
        producto.cantidad = 0;
        producto.ventaTotal = 0;   
    } else {
        totalNuevo = Number((producto.precio_x_unidad * cantNum).toFixed(2));
        if(subtotal) subtotal.value = totalNuevo;

        producto.cantidad = cantNum;
        producto.ventaTotal = totalNuevo;   
    }

    cambiaPrecio();
    
    let inputPagaCon = document.getElementById("pagaCon");
    if(inputPagaCon) calculaCambio(inputPagaCon.value);
}

function cambiarPorImporte(id,indice,precio){
    const producto = carrito.find(p => p.id === id);
    let precioNum = parseFloat(precio);
    if(isNaN(precioNum)) precioNum = 0;

    let cantidad = document.getElementById(`cantidad-${indice}`);
    let cantidadNuevo = Number((precioNum / producto.precio_x_unidad).toFixed(3));
    
    if(cantidad) cantidad.value = cantidadNuevo;

    producto.cantidad = cantidadNuevo;
    producto.ventaTotal = Number(precioNum.toFixed(2)); // ◄ Forzado a número estricto sin comillas

    cambiaPrecio();
    
    // 💡 SOLUCIÓN: Pasamos el valor actual del input para recalcular el cambio
    let inputPagaCon = document.getElementById("pagaCon");
    if(inputPagaCon) calculaCambio(inputPagaCon.value);
}

function cambiaPrecio(){
    let tVenta = document.getElementById("totalVenta");
    let total = 0;
    carrito.forEach(p => total += parseFloat(p.ventaTotal || 0));
    
    if(tVenta) {
        tVenta.innerText = (carrito.length) ? `$${total.toFixed(2)}` : `$0.00`;
    }
}

function calculaCambio(dineroCliente) {
    let dinero = parseFloat(dineroCliente);
    if (isNaN(dinero)) dinero = 0;

    let tVentaElemento = document.getElementById("totalVenta");
    if (!tVentaElemento) return;
    
    let tVenta = Number(tVentaElemento.innerText.replace('$', ''));
    
    let cambioVenta = document.getElementById("cambioVenta");
    if (!cambioVenta) return;

    let cambio = dinero - tVenta;

    // 💡 Corregido innerText con 'r'
    cambioVenta.innerText = (cambio < 0) ? "$0.00" : `$${cambio.toFixed(2)}`;
}

function preparaJson(){
    let montoVenta = document.getElementById("pagaCon")
    montoVenta = (montoVenta) ? Number(montoVenta.value) : 0.0;
    const totalTexto = document.getElementById("totalVenta").innerText.replace('$', '');
    const totalNumerico = parseFloat(totalTexto);
    const tipo = document.getElementById("metodoPago").value.toUpperCase();
    const fecha = new Intl.DateTimeFormat('fr-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

    const json = {
        id: null,
        fecha: fecha,
        detalles : carrito.map(p => {
            return {
                id: p.id,
                cantidad: p.cantidad,
                ventaTotal: p.ventaTotal
            }
        }),
        tipoPago: tipo,
        monto: montoVenta
    }
    console.log(json);
    return json;
}

