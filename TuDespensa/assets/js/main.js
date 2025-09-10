
document.addEventListener("DOMContentLoaded", () => {
  const path = location.pathname;

  // Home
  if(path.endsWith("/index.html") || path.endsWith("/")){
    const list = document.getElementById("home-products");
    if(list){
      const prods = JSON.parse(localStorage.getItem("adminProducts")) || PRODUCTS;
      list.innerHTML = prods.slice(0,4).map(cardHTML).join("");
    }
  }

  // Registro
  if(path.endsWith("/registro.html")){
    const form = document.getElementById("form-registro");
    bindRegionComuna(form);
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      if(!validarRUN(data.run)){ setError(form,'run','RUN inválido'); ok=false; } else setError(form,'run','');
      if(!data.nombres){ setError(form,'nombres','Requerido'); ok=false;} else setError(form,'nombres','');
      if(!data.apellidos){ setError(form,'apellidos','Requerido'); ok=false;} else setError(form,'apellidos','');
      if(!data.correo || data.correo.length>100 || !emailDomainValid(data.correo)){ setError(form,'correo','Correo inválido (duoc.cl / profesor.duoc.cl / gmail.com)'); ok=false;} else setError(form,'correo','');
      if(!data.tipo){ setError(form,'tipo','Seleccione'); ok=false;} else setError(form,'tipo','');
      if(!data.region){ setError(form,'region','Seleccione'); ok=false;} else setError(form,'region','');
      if(!data.comuna){ setError(form,'comuna','Seleccione'); ok=false;} else setError(form,'comuna','');
      if(!data.direccion || data.direccion.length>300){ setError(form,'direccion','Máx 300'); ok=false;} else setError(form,'direccion','');
      if(ok){
        const users = JSON.parse(localStorage.getItem("adminUsers")||"[]");
        users.push({ ...data });
        localStorage.setItem("adminUsers", JSON.stringify(users));
        document.getElementById("registro-msg").textContent = "✅ Usuario registrado (demo).";
        form.reset();
      }
    });
  }

  // Login
  if(path.endsWith("/login.html")){
    const form = document.getElementById("form-login");
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      if(!data.correo || data.correo.length>100 || !emailDomainValid(data.correo)){ setError(form,'correo','Correo inválido'); ok=false;} else setError(form,'correo','');
      const pw = data.password || "";
      if(pw.length<4 || pw.length>10){ setError(form,'password','Contraseña 4 a 10'); ok=false;} else setError(form,'password','');
      if(ok){ document.getElementById("login-msg").textContent = "✅ Sesión iniciada (demo)"; }
    });
  }

  // Contacto
  if(path.endsWith("/contacto.html")){
    const form = document.getElementById("form-contacto");
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      if(!data.nombre || data.nombre.length>100){ setError(form,'nombre','Requerido (≤100)'); ok=false;} else setError(form,'nombre','');
      if(data.correo && (!emailDomainValid(data.correo) || data.correo.length>100)){ setError(form,'correo','Correo inválido'); ok=false;} else setError(form,'correo','');
      if(!data.comentario || data.comentario.length>500){ setError(form,'comentario','Requerido (≤500)'); ok=false;} else setError(form,'comentario','');
      if(ok){ document.getElementById("contacto-msg").textContent = "✅ Consulta enviada (demo)"; form.reset(); }
    });
  }

  // Productos
  if(path.endsWith("/productos.html")){
    const list = document.getElementById("product-list");
    const prods = JSON.parse(localStorage.getItem("adminProducts")) || PRODUCTS;
    list.innerHTML = prods.map(p => `
      <article class="card product">
        <img src="${p.img}" alt="${p.nombre}" />
        <div><strong>${p.nombre}</strong><br/><span class="badge">${p.categoria}</span></div>
        <div class="price">$${p.precio.toLocaleString('es-CL')}</div>
        <div style="display:flex;gap:8px">
          <a class="btn small outline" href="producto.html?id=${p.id}">Ver</a>
          <button class="btn small" onclick="Cart.add(findProduct(${p.id}))">Añadir</button>
        </div>
      </article>
    `).join("");
  }

  // Detalle producto
  if(path.endsWith("/producto.html")){
    const params = new URLSearchParams(location.search);
    const id = parseInt(params.get('id'),10);
    const p = findProduct(id);
    const cont = document.getElementById("product-detail");
    if(p){
      cont.innerHTML = `
        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <img src="${p.img}" alt="${p.nombre}" />
          <div>
            <h1>${p.nombre}</h1>
            <p class="badge">${p.categoria}</p>
            <p>${p.desc}</p>
            <p><strong>Notas:</strong> ${p.notas}</p>
            <p class="price">$${p.precio.toLocaleString('es-CL')}</p>
            <button class="btn" onclick="Cart.add(findProduct(${p.id}))">Añadir al carrito</button>
          </div>
        </div>
      `;
    }else{
      cont.innerHTML = '<p>Producto no encontrado.</p>';
    }
  }

  // Admin tablas
  if(path.endsWith("/admin/usuarios.html")){
    const tbody = document.querySelector("#tabla-usuarios tbody");
    const users = JSON.parse(localStorage.getItem("adminUsers")||"[]");
    tbody.innerHTML = users.map(u=>`<tr><td>${u.run}</td><td>${u.nombres} ${u.apellidos}</td><td>${u.correo}</td><td>${u.tipo}</td></tr>`).join("");
  }
  if(path.endsWith("/admin/productos.html")){
    const tbody = document.querySelector("#tabla-productos tbody");
    const prods = JSON.parse(localStorage.getItem("adminProducts")||"[]");
    tbody.innerHTML = prods.map(p=>`<tr><td>${p.codigo}</td><td>${p.nombre}</td><td>$${p.precio.toLocaleString('es-CL')}</td><td>${p.stock}</td><td>${p.categoria}</td></tr>`).join("");
  }
  if(path.endsWith("/admin/usuarios-nuevo.html")){
    const form = document.getElementById("form-admin-usuario");
    bindRegionComuna(form);
    form.addEventListener("submit",(e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      if(!validarRUN(data.run)){ setError(form,'run','RUN inválido'); ok=false; } else setError(form,'run','');
      if(!data.nombres || data.nombres.length>50){ setError(form,'nombres','≤50'); ok=false; } else setError(form,'nombres','');
      if(!data.apellidos || data.apellidos.length>100){ setError(form,'apellidos','≤100'); ok=false; } else setError(form,'apellidos','');
      if(!data.correo || data.correo.length>100 || !emailDomainValid(data.correo)){ setError(form,'correo','Correo inválido'); ok=false; } else setError(form,'correo','');
      if(!data.tipo){ setError(form,'tipo','Seleccione'); ok=false; }
      if(!data.region){ setError(form,'region','Seleccione'); ok=false; }
      if(!data.comuna){ setError(form,'comuna','Seleccione'); ok=false; }
      if(!data.direccion || data.direccion.length>300){ setError(form,'direccion','≤300'); ok=false; } else setError(form,'direccion','');
      if(ok){
        const users = JSON.parse(localStorage.getItem("adminUsers")||"[]");
        users.push(data);
        localStorage.setItem("adminUsers", JSON.stringify(users));
        document.getElementById("admin-user-msg").textContent = "✅ Usuario guardado (demo)";
        form.reset();
      }
    });
  }
  if(path.endsWith("/admin/productos-nuevo.html")){
    const form = document.getElementById("form-admin-producto");
    form.addEventListener("submit",(e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      if(!data.codigo || data.codigo.length<3){ setError(form,'codigo','≥3'); ok=false; } else setError(form,'codigo','');
      if(!data.nombre || data.nombre.length>100){ setError(form,'nombre','≤100'); ok=false; } else setError(form,'nombre','');
      if(data.descripcion && data.descripcion.length>500){ setError(form,'descripcion','≤500'); ok=false; }
      const precio = parseFloat(data.precio);
      if(isNaN(precio) || precio<0){ setError(form,'precio','≥ 0'); ok=false; } else setError(form,'precio','');
      const stock = parseInt(data.stock,10);
      if(!Number.isInteger(stock) || stock<0){ setError(form,'stock','entero ≥ 0'); ok=false; } else setError(form,'stock','');
      if(data.stockCritico && (!Number.isInteger(parseInt(data.stockCritico,10)) || parseInt(data.stockCritico,10)<0)){ setError(form,'stockCritico','entero ≥ 0'); ok=false; }
      if(!data.categoria){ setError(form,'categoria','Seleccione'); ok=false; }
      if(ok){
        const prods = JSON.parse(localStorage.getItem("adminProducts")||"[]");
        const id = prods.length? Math.max(...prods.map(p=>p.id||0))+1 : 1;
        prods.push({ id, codigo:data.codigo, nombre:data.nombre, desc:data.descripcion||"", precio:precio, stock:stock, stockCritico: parseInt(data.stockCritico||"0",10), categoria:data.categoria, img:data.imagen||"assets/img/banner_supermercado.svg", notas:"" });
        localStorage.setItem("adminProducts", JSON.stringify(prods));
        document.getElementById("admin-prod-msg").textContent = "✅ Producto guardado (demo)";
        form.reset();
      }
    });
  }
});

function cardHTML(p){
  return `<article class="card product">
    <img src="${p.img}" alt="${p.nombre}" />
    <div><strong>${p.nombre}</strong><br/><span class="badge">${p.categoria}</span></div>
    <div class="price">$${p.precio.toLocaleString('es-CL')}</div>
    <div style="display:flex;gap:8px">
      <a class="btn small outline" href="producto.html?id=${p.id}">Ver</a>
      <button class="btn small" onclick="Cart.add(findProduct(${p.id}))">Añadir</button>
    </div>
  </article>`;
}
function findProduct(id){
  const prods = JSON.parse(localStorage.getItem("adminProducts")) || PRODUCTS;
  return prods.find(p=>p.id===id);
}
