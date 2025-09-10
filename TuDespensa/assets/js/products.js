
// Catálogo inicial de supermercado (TuDespensa) con imágenes propias (SVG)
const PRODUCTS = [
  {id:1, codigo:"TD-001", nombre:"Manzana Roja 1kg", precio:1290, categoria:"Frutas", stock:80, stockCritico:10, img:"assets/img/manzana.svg", notas:"Frescas, origen Chile", desc:"Selección de manzana roja por kilo."},
  {id:2, codigo:"TD-002", nombre:"Banana 1kg", precio:1490, categoria:"Frutas", stock:70, stockCritico:10, img:"assets/img/banana.svg", notas:"Maduración controlada", desc:"Bananas de calibre medio por kilo."},
  {id:3, codigo:"TD-003", nombre:"Lechuga Escarola", precio:990, categoria:"Verduras", stock:60, stockCritico:8, img:"assets/img/lechuga.svg", notas:"Lavada y lista", desc:"Lechuga fresca para ensaladas."},
  {id:4, codigo:"TD-004", nombre:"Tomate 1kg", precio:1390, categoria:"Verduras", stock:90, stockCritico:12, img:"assets/img/tomate.svg", notas:"Para ensalada o salsa", desc:"Tomate rojo, variedad limachino."},
  {id:5, codigo:"TD-005", nombre:"Leche Entera 1L", precio:1090, categoria:"Lácteos", stock:120, stockCritico:15, img:"assets/img/leche.svg", notas:"Larga duración", desc:"Leche UHT entera 1 litro."},
  {id:6, codigo:"TD-006", nombre:"Pan Marraqueta 1kg", precio:1790, categoria:"Panadería", stock:40, stockCritico:6, img:"assets/img/pan.svg", notas:"Horneado del día", desc:"Pan marraqueta crujiente."},
  {id:7, codigo:"TD-007", nombre:"Arroz Grano Largo 1kg", precio:1590, categoria:"Abarrotes", stock:100, stockCritico:12, img:"assets/img/arroz.svg", notas:"No se pasa", desc:"Arroz grano largo tradicional."},
  {id:8, codigo:"TD-008", nombre:"Agua Mineral 1.5L", precio:890, categoria:"Bebidas", stock:150, stockCritico:20, img:"assets/img/agua.svg", notas:"Sin gas", desc:"Agua mineral formato 1.5 litros."}
];

(function seed(){
  const raw = localStorage.getItem("adminProducts");
  let shouldSeed = false;
  if(!raw){
    shouldSeed = true;
  } else {
    try{
      const parsed = JSON.parse(raw);
      const looksLikePharmacy = Array.isArray(parsed) && parsed.some(p => {
        const cat = (p && p.categoria) || "";
        const cod = (p && p.codigo) || "";
        return /^FS-/.test(cod) || ["Analgésicos","Antigripales","Higiene","Dispositivos"].includes(cat);
      });
      if(looksLikePharmacy) shouldSeed = true;
    }catch{ shouldSeed = true; }
  }
  if(shouldSeed){
    localStorage.setItem("adminProducts", JSON.stringify(PRODUCTS));
  }
  if(!localStorage.getItem("adminUsers")){
    localStorage.setItem("adminUsers", JSON.stringify([]));
  }
})();
