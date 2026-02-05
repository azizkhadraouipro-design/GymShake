// GymShake — mini e-commerce (catalogue + filtres + panier + checkout)
// Stockage panier: localStorage["gymshake_cart"]

const CATALOG = [
  { id:"apex-legging", name:"Apex Seamless Leggings", price:58, gender:"Women", type:"Leggings", usage:"Training", tags:["Best Seller","Squat-proof"], colors:["Noir","Graphite","Lilac"], sizes:["XS","S","M","L"], bullets:["Tissu squat-proof & opaque","Compression légère, maintien ventre","Respirant, séchage rapide","Coutures seamless anti-irritation"]},
  { id:"pulse-short", name:"Pulse Training Shorts 5\"", price:39, gender:"Women", type:"Shorts", usage:"Training", tags:["New"], colors:["Noir","Olive"], sizes:["XS","S","M","L"], bullets:["Coupe 5 pouces: stabilité en mouvement","Anti-remontée","Poche intérieure clé","Stretch 4D"]},
  { id:"core-bra", name:"Core Support Sports Bra", price:36, gender:"Women", type:"Sports Bras", usage:"Training", tags:["Best Seller"], colors:["Noir","Sand","Teal"], sizes:["XS","S","M","L"], bullets:["Maintien medium","Bretelles confort, sans points de pression","Tissu anti-transpiration","Pads amovibles"]},
  { id:"stride-jacket", name:"Stride Running Jacket", price:72, gender:"Women", type:"Jackets", usage:"Running", tags:["New"], colors:["Noir","Ice"], sizes:["XS","S","M","L"], bullets:["Coupe coupe-vent","Zips respirants","Bandes réfléchissantes","Poches zippées"]},

  { id:"prime-tee", name:"Prime Performance Tee", price:32, gender:"Men", type:"T-Shirts", usage:"Training", tags:["Best Seller"], colors:["Noir","Stone","Navy"], sizes:["S","M","L","XL"], bullets:["Ultra léger","Anti-odeurs","Séchage rapide","Coupe athlétique"]},
  { id:"flex-tank", name:"Flex Training Tank", price:28, gender:"Men", type:"T-Shirts", usage:"Training", tags:["New"], colors:["Noir","Charcoal"], sizes:["S","M","L","XL"], bullets:["Liberté épaules","Respirant","Stretch confortable","Idéal push/pull"]},
  { id:"motion-hoodie", name:"Motion Zip Hoodie", price:64, gender:"Unisex", type:"Hoodies", usage:"Lifestyle", tags:["Best Seller"], colors:["Noir","Ash"], sizes:["S","M","L","XL"], bullets:["Molleton premium","Zip YKK","Capuche structurée","Coupe clean, street"]},
  { id:"recover-jogger", name:"Recover Joggers", price:56, gender:"Unisex", type:"Joggers", usage:"Lifestyle", tags:["New"], colors:["Noir","Cocoa"], sizes:["S","M","L","XL"], bullets:["Taille ajustable","Chevilles resserrées","Poches profondes","Tissu doux, durable"]},

  { id:"grip-socks", name:"Grip Socks Pro", price:14, gender:"Unisex", type:"Accessories", usage:"Training", tags:["Best Seller"], colors:["Noir/Blanc"], sizes:["35-38","39-42","43-46"], bullets:["Grip anti-glisse","Renfort talon/pointe","Respirant","Lot performant"]},
  { id:"lift-straps", name:"Lift Straps", price:16, gender:"Unisex", type:"Accessories", usage:"Training", tags:["New"], colors:["Noir"], sizes:["TU"], bullets:["Meilleur grip tirage","Confort poignet","Durable","Pour deadlift/row"]},
  { id:"shaker-700", name:"GymShake Shaker 700ml", price:12, gender:"Unisex", type:"Accessories", usage:"Lifestyle", tags:["New"], colors:["Smoke","Clear"], sizes:["TU"], bullets:["700ml","Bille anti-grumeaux","Bouchon étanche","Sans BPA"]},
  { id:"velocity-short", name:"Velocity Run Shorts 2-in-1", price:44, gender:"Men", type:"Shorts", usage:"Running", tags:["New"], colors:["Noir","Navy"], sizes:["S","M","L","XL"], bullets:["2-en-1: maintien + liberté","Poche téléphone","Tissu léger","Cordon ajustable"]},
];

function euro(n){ return new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n); }

function getCart(){
  try{ return JSON.parse(localStorage.getItem("gymshake_cart") || "[]"); }
  catch{ return []; }
}
function setCart(items){
  localStorage.setItem("gymshake_cart", JSON.stringify(items));
  updateCartBadge();
}
function cartCount(){
  return getCart().reduce((acc,it)=> acc + (it.qty||0), 0);
}
function updateCartBadge(){
  const el = document.querySelector("[data-cart-count]");
  if(!el) return;
  const c = cartCount();
  el.textContent = c;
  el.style.opacity = c ? "1" : ".65";
}
function addToCart({id, size, color, qty}){
  const cart = getCart();
  const key = `${id}__${size}__${color}`;
  const existing = cart.find(x=>x.key===key);
  if(existing) existing.qty += qty;
  else cart.push({ key, id, size, color, qty });
  setCart(cart);
  toast("Ajouté au panier ✅");
}
function removeFromCart(key){
  const cart = getCart().filter(x=>x.key!==key);
  setCart(cart);
}
function changeQty(key, delta){
  const cart = getCart();
  const it = cart.find(x=>x.key===key);
  if(!it) return;
  it.qty = Math.max(1, it.qty + delta);
  setCart(cart);
}
function clearCart(){ setCart([]); }

function toast(msg){
  const t = document.querySelector("#toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=> t.classList.remove("show"), 2200);
}

function openCart(){ document.querySelector("#drawer")?.classList.add("open"); renderCartDrawer(); }
function closeCart(){ document.querySelector("#drawer")?.classList.remove("open"); }

function findProduct(id){ return CATALOG.find(p=>p.id===id); }

function cartTotals(){
  const cart = getCart();
  let subtotal = 0;
  for(const it of cart){
    const p = findProduct(it.id);
    if(p) subtotal += p.price * it.qty;
  }
  const shipping = subtotal >= 75 || subtotal === 0 ? 0 : 5.9;
  return { subtotal, shipping, total: subtotal + shipping };
}

function renderCartDrawer(){
  const wrap = document.querySelector("[data-cart-items]");
  const totalsEl = document.querySelector("[data-cart-totals]");
  if(!wrap || !totalsEl) return;

  const cart = getCart();
  wrap.innerHTML = "";

  if(cart.length===0){
    wrap.innerHTML = `<div class="notice"><b>Panier vide.</b> Ajoute un article pour commencer.</div>`;
  } else {
    for(const it of cart){
      const p = findProduct(it.id);
      if(!p) continue;
      const item = document.createElement("div");
      item.className = "cartItem";
      item.innerHTML = `
        <div class="cartThumb" aria-hidden="true"></div>
        <div>
          <div class="cartLine">
            <div>
              <div class="cartName">${p.name}</div>
              <div class="cartSub">${it.color} · ${it.size}</div>
            </div>
            <div class="prodPrice">${euro(p.price)}</div>
          </div>
          <div class="cartActions">
            <div class="qty">
              <button type="button" data-qminus="${it.key}">−</button>
              <input type="text" value="${it.qty}" readonly />
              <button type="button" data-qplus="${it.key}">+</button>
            </div>
            <button class="linkDanger" type="button" data-remove="${it.key}">Supprimer</button>
          </div>
        </div>
      `;
      wrap.appendChild(item);
    }
  }

  const {subtotal, shipping, total} = cartTotals();
  totalsEl.innerHTML = `
    <div class="totalRow"><span>Sous-total</span><span>${euro(subtotal)}</span></div>
    <div class="totalRow"><span>Livraison</span><span>${shipping===0 ? "Offerte" : euro(shipping)}</span></div>
    <div class="hr"></div>
    <div class="totalRow"><b>Total</b><b>${euro(total)}</b></div>
    <div class="notice" style="margin-top:12px">
      Livraison offerte dès <b>75€</b>. Retours <b>30 jours</b>. Paiements sécurisés.
    </div>
  `;

  // Bind events
  wrap.querySelectorAll("[data-remove]").forEach(btn=>{
    btn.addEventListener("click", ()=>{ removeFromCart(btn.dataset.remove); renderCartDrawer(); toast("Supprimé"); });
  });
  wrap.querySelectorAll("[data-qminus]").forEach(btn=>{
    btn.addEventListener("click", ()=>{ changeQty(btn.dataset.qminus, -1); renderCartDrawer(); });
  });
  wrap.querySelectorAll("[data-qplus]").forEach(btn=>{
    btn.addEventListener("click", ()=>{ changeQty(btn.dataset.qplus, +1); renderCartDrawer(); });
  });
}

function initNav(){
  updateCartBadge();

  document.querySelectorAll("[data-open-cart]").forEach(b=> b.addEventListener("click", openCart));
  document.querySelector("#drawerBack")?.addEventListener("click", closeCart);
  document.querySelector("#closeCart")?.addEventListener("click", closeCart);

  // checkout simulate
  document.querySelector("[data-checkout]")?.addEventListener("click", ()=>{
    renderCartDrawer();
    document.querySelector("#checkoutStep")?.scrollIntoView({behavior:"smooth"});
  });
}

function initHome(){
  // Best-sellers grid
  const grid = document.querySelector("[data-home-grid]");
  if(!grid) return;

  const best = CATALOG.filter(p=>p.tags.includes("Best Seller")).slice(0,8);
  grid.innerHTML = best.map(cardHTML).join("");
  bindCardActions(grid);
}

function initShop(){
  const grid = document.querySelector("[data-shop-grid]");
  if(!grid) return;

  const filters = {
    q:"",
    gender:"All",
    type:"All",
    usage:"All",
    tag:"All",
    sort:"best"
  };

  const genderSel = document.querySelector("#fGender");
  const typeSel = document.querySelector("#fType");
  const usageSel = document.querySelector("#fUsage");
  const tagSel = document.querySelector("#fTag");
  const sortSel = document.querySelector("#fSort");
  const qInput = document.querySelector("#fQuery");

  function render(){
    let items = [...CATALOG];

    if(filters.q){
      const q = filters.q.toLowerCase();
      items = items.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.usage.toLowerCase().includes(q)
      );
    }
    if(filters.gender !== "All") items = items.filter(p=>p.gender===filters.gender);
    if(filters.type !== "All") items = items.filter(p=>p.type===filters.type);
    if(filters.usage !== "All") items = items.filter(p=>p.usage===filters.usage);
    if(filters.tag !== "All") items = items.filter(p=>p.tags.includes(filters.tag));

    switch(filters.sort){
      case "price_asc": items.sort((a,b)=>a.price-b.price); break;
      case "price_desc": items.sort((a,b)=>b.price-a.price); break;
      case "new": items.sort((a,b)=> (b.tags.includes("New")?1:0) - (a.tags.includes("New")?1:0)); break;
      default: // best
        items.sort((a,b)=> (b.tags.includes("Best Seller")?1:0) - (a.tags.includes("Best Seller")?1:0));
    }

    grid.innerHTML = items.map(cardHTML).join("");
    bindCardActions(grid);

    const countEl = document.querySelector("[data-count]");
    if(countEl) countEl.textContent = `${items.length} produits`;
  }

  // Populate selects
  const unique = (arr)=> [...new Set(arr)].sort();
  const types = unique(CATALOG.map(p=>p.type));
  const usages = unique(CATALOG.map(p=>p.usage));
  const genders = unique(CATALOG.map(p=>p.gender));

  function fill(sel, values){
    if(!sel) return;
    sel.innerHTML = `<option value="All">Tous</option>` + values.map(v=>`<option value="${v}">${v}</option>`).join("");
  }
  fill(genderSel, ["Women","Men","Unisex"].filter(g=>genders.includes(g)));
  fill(typeSel, types);
  fill(usageSel, usages);

  if(tagSel) tagSel.innerHTML = `
    <option value="All">Tous</option>
    <option value="Best Seller">Best Seller</option>
    <option value="New">New</option>
    <option value="Squat-proof">Squat-proof</option>
  `;

  // Bind
  qInput?.addEventListener("input", (e)=>{ filters.q = e.target.value.trim(); render(); });
  genderSel?.addEventListener("change", (e)=>{ filters.gender = e.target.value; render(); });
  typeSel?.addEventListener("change", (e)=>{ filters.type = e.target.value; render(); });
  usageSel?.addEventListener("change", (e)=>{ filters.usage = e.target.value; render(); });
  tagSel?.addEventListener("change", (e)=>{ filters.tag = e.target.value; render(); });
  sortSel?.addEventListener("change", (e)=>{ filters.sort = e.target.value; render(); });

  render();
}

function initProductPage(){
  const root = document.querySelector("[data-product]");
  if(!root) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "apex-legging";
  const p = findProduct(id) || CATALOG[0];

  document.title = `${p.name} — GymShake`;

  root.querySelector("[data-p-name]").textContent = p.name;
  root.querySelector("[data-p-price]").textContent = euro(p.price);
  root.querySelector("[data-p-type]").textContent = `${p.type} · ${p.usage}`;
  root.querySelector("[data-p-desc]").textContent =
    "Performance you can feel. Conçu pour l’entraînement et pensé pour durer : respirant, confortable, et clean au quotidien.";

  const bullets = root.querySelector("[data-p-bullets]");
  bullets.innerHTML = p.bullets.map(b=>`<div class="tag">${b}</div>`).join("");

  const colorSel = root.querySelector("#pColor");
  const sizeSel = root.querySelector("#pSize");

  colorSel.innerHTML = p.colors.map(c=>`<option value="${c}">${c}</option>`).join("");
  sizeSel.innerHTML = p.sizes.map(s=>`<option value="${s}">${s}</option>`).join("");

  let qty = 1;
  const qtyInput = root.querySelector("#pQty");
  const minus = root.querySelector("#pMinus");
  const plus = root.querySelector("#pPlus");
  function syncQty(){ qtyInput.value = String(qty); }
  minus.addEventListener("click", ()=>{ qty = Math.max(1, qty-1); syncQty(); });
  plus.addEventListener("click", ()=>{ qty = Math.min(99, qty+1); syncQty(); });
  syncQty();

  root.querySelector("[data-add]").addEventListener("click", ()=>{
    addToCart({ id:p.id, size:sizeSel.value, color:colorSel.value, qty });
  });

  root.querySelector("[data-buy]").addEventListener("click", ()=>{
    addToCart({ id:p.id, size:sizeSel.value, color:colorSel.value, qty });
    openCart();
  });

  // Recommendations
  const rec = document.querySelector("[data-reco]");
  if(rec){
    const recos = CATALOG.filter(x=> x.id!==p.id && (x.gender===p.gender || x.gender==="Unisex")).slice(0,4);
    rec.innerHTML = recos.map(cardHTML).join("");
    bindCardActions(rec);
  }
}

function cardHTML(p){
  const tagBadges = p.tags.map(t=>{
    const cls = t==="Best Seller" ? "hot" : (t==="New" ? "new" : "");
    return `<span class="tag ${cls}">${t}</span>`;
  }).join("");

  return `
  <div class="product">
    <a href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${p.name}">
      <div class="prodImg"></div>
    </a>
    <div class="prodTop">
      <div class="prodName">${p.name}</div>
      <div class="prodPrice">${euro(p.price)}</div>
    </div>
    <div class="prodMeta">
      <span class="tag">${p.gender}</span>
      <span class="tag">${p.type}</span>
      <span class="tag">${p.usage}</span>
      ${tagBadges}
    </div>
    <div class="prodActions">
      <button class="smallBtn" data-view="${p.id}">Voir</button>
      <button class="smallBtn primary" data-quick="${p.id}">Quick add</button>
    </div>
  </div>
  `;
}

function bindCardActions(root){
  root.querySelectorAll("[data-view]").forEach(b=>{
    b.addEventListener("click", ()=> location.href = `product.html?id=${encodeURIComponent(b.dataset.view)}`);
  });

  // Quick add: prend taille/couleur 1 par défaut (UX: rapide)
  root.querySelectorAll("[data-quick]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const p = findProduct(b.dataset.quick);
      if(!p) return;
      addToCart({ id:p.id, size:p.sizes[0], color:p.colors[0], qty:1 });
    });
  });
}

function initCheckoutSim(){
  const box = document.querySelector("#checkoutStep");
  if(!box) return;

  const btnConfirm = document.querySelector("#confirmOrder");
  btnConfirm?.addEventListener("click", ()=>{
    const cart = getCart();
    if(cart.length===0){ toast("Ajoute un article avant de valider."); return; }
    clearCart();
    renderCartDrawer();
    toast("Commande confirmée (simulation) 🎉");
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  initNav();
  initHome();
  initShop();
  initProductPage();
  initCheckoutSim();
  updateCartBadge();
});
