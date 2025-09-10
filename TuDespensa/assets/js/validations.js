
const ALLOWED_DOMAINS = ['duoc.cl','profesor.duoc.cl','gmail.com'];
function emailDomainValid(email){
  const parts = email.split('@');
  if(parts.length!==2) return false;
  return ALLOWED_DOMAINS.includes(parts[1]);
}
function validarRUN(run){
  const clean = run.toUpperCase().replace(/[^0-9K]/g,'');
  if(clean.length < 7 || clean.length > 9) return false;
  const cuerpo = clean.slice(0,-1);
  const dv = clean.slice(-1);
  let suma = 0, mult = 2;
  for(let i=cuerpo.length-1; i>=0; i--){
    suma += parseInt(cuerpo[i],10)*mult;
    mult = mult===7 ? 2 : mult+1;
  }
  const resto = 11 - (suma % 11);
  const dvCalc = (resto===11) ? '0' : (resto===10 ? 'K' : String(resto));
  return dv === dvCalc;
}
const REGIONES = {
  'Metropolitana': ['Santiago','Maipú','Ñuñoa','Las Condes','Puente Alto'],
  'Valparaíso': ['Valparaíso','Viña del Mar','Quilpué'],
  'Biobío': ['Concepción','Talcahuano']
};
function bindRegionComuna(form){
  const regionSel = form.querySelector('select[name="region"]');
  const comunaSel = form.querySelector('select[name="comuna"]');
  if(!regionSel || !comunaSel) return;
  regionSel.innerHTML = '<option value="">Seleccione…</option>' + Object.keys(REGIONES).map(r=>`<option>${r}</option>`).join('');
  regionSel.addEventListener('change', ()=>{
    const comunas = REGIONES[regionSel.value] || [];
    comunaSel.innerHTML = '<option value="">Seleccione…</option>'+comunas.map(c=>`<option>${c}</option>`).join('');
  });
}
function setError(form, field, msg){
  const el = form.querySelector(`[name="${field}"]`);
  const err = form.querySelector(`[data-error-for="${field}"]`);
  if(el){ el.style.borderColor = msg ? '#e35b5b' : 'var(--border)'; }
  if(err){ err.textContent = msg || ''; }
}
