
const Cart = {
  key: "fs_cart",
  get(){ return JSON.parse(localStorage.getItem(this.key) || "[]"); },
  save(items){ localStorage.setItem(this.key, JSON.stringify(items)); Cart.render(); },
  add(product, qty=1){
    const items = this.get();
    const idx = items.findIndex(i=>i.id===product.id);
    if(idx>=0){ items[idx].qty += qty; } else { items.push({id:product.id,nombre:product.nombre,precio:product.precio,qty}); }
    this.save(items);
  },
  remove(id){
    const items = this.get().filter(i=>i.id!==id);
    this.save(items);
  },
  clear(){ this.save([]); },
  total(){ return this.get().reduce((s,i)=>s+i.precio*i.qty,0); },
  render(){
    const cart = document.getElementById("cart");
    if(!cart) return;
    const itemsDiv = document.getElementById("cart-items");
    const totalSpan = document.getElementById("cart-total");
    const items = this.get();
    if(items.length===0){
      itemsDiv.innerHTML = '<p class="muted">Tu carrito está vacío.</p>';
    }else{
      itemsDiv.innerHTML = items.map(i=>`
        <div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px dashed var(--border)">
          <div><strong>${i.nombre}</strong><br/><small>x${i.qty}</small></div>
          <div>
            $${(i.precio*i.qty).toLocaleString('es-CL')}
            <button class="btn small outline" onclick="Cart.remove(${i.id})">Eliminar</button>
          </div>
        </div>`).join("");
    }
    totalSpan.textContent = "$"+Cart.total().toLocaleString('es-CL');
    cart.style.display = "block";
  }
};
document.addEventListener("DOMContentLoaded", ()=>Cart.render());
