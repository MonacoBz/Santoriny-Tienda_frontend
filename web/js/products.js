const tableB = document.getElementById("tabla-productos")

let productos = [];

document.addEventListener("DOMContentLoaded",async () => {
    productos = await getData("http://localhost:8080/api/productos");
    console.log(productos);
    pintaProductos(productos);
})

async function getData(URL){
    const response = await fetch(URL);
    const json = await response.json();
    return json;
}

function pintaProductos(productos){

    productos.forEach((p,index) => {
        console.log("entro ;:D")
        tableB.appendChild(creaFila(p,index));
    });
}

function creaFila(p,index){
    var tr = document.createElement("tr");
    tr.index = index;
    
    var tdIndice  = document.createElement("td");
    tdIndice.innerText = `${index + 1}`
    tdIndice.setAttribute('class','ps-4 fw-bold text-muted');

    var tdImagen = creaImagenTd();
    
    var tdNombre = document.createElement("td");
    tdNombre.innerText = p.nombre;
    tdNombre.setAttribute('class','fw-bold');

    var tdPrecio = document.createElement("td");
    tdPrecio.innerText = `$${p.precio_x_unidad.toFixed(2)}`
    tdPrecio.setAttribute('class','fw-bold text-success');

    var tdUnidad = document.createElement("td");
    tdUnidad.innerText = p.unidad.nombre;

    var tdCategoria = document.createElement("td");
    tdCategoria.innerText = p.categoria.nombre;

    var tdTipoAlimento = document.createElement("td")
    tdTipoAlimento.innerHTML = p.tipoAlimento.nombre;

    var tdActivo = document.createElement("td");
    var span  = document.createElement("span");
    span.innerText = `activo`;
    span.setAttribute('class','badge bg-success');
    tdActivo.appendChild(span);

    var tdBoton = document.createElement("td");
    var btn = document.createElement("button");
    var iElement = document.createElement("i");
    iElement.setAttribute('class','bi bi-pencil-square')
    btn.appendChild(iElement);
    btn.setAttribute('class','btn btn-sm btn-outline-primary me-1');
    btn.setAttribute('title','Editar');
    btn.setAttribute('data-bs-toggle','modal');
    btn.setAttribute('data-bs-target','#modalProducto');
    tdBoton.setAttribute('class','text-center pe-4');
    tdBoton.appendChild(btn);

    tr.appendChild(tdIndice);
    tr.appendChild(tdImagen);
    tr.appendChild(tdNombre);
    tr.appendChild(tdPrecio);
    tr.appendChild(tdUnidad);
    tr.appendChild(tdCategoria);
    tr.appendChild(tdTipoAlimento);
    tr.appendChild(tdActivo);
    tr.appendChild(tdBoton);

    return tr;
}
function creaImagenTd(){
    var imagenTd = document.createElement("td");
    const img = document.createElement('img');
    img.src = 'https://via.placeholder.com/50';
    img.alt = 'Producto';
    img.classList.add('rounded');
    img.style.width = '50px';
    img.style.height = '50px';
    img.style.objectFit = 'cover';

    imagenTd.appendChild(img)
    return imagenTd;
}