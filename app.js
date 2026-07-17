const products = [
  {id:'nocturne',name:'Nocturne',cat:'Signature florale',cutout:'cutouts/nocturne.png',detail:'Broderie(2).jpg',desc:'Noir profond, broderie ton sur ton et composition florale ivoire.'},
  {id:'celeste',name:'Céleste',cat:'Signature florale',cutout:'cutouts/celeste.png',detail:'Broderie.jpg',desc:'Blanc lumineux et tracé floral bleu ciel, comme un matin calme.'},
  {id:'grenat',name:'Grenat',cat:'Signature florale',cutout:'cutouts/grenat.png',detail:'Broderie(1).jpg',desc:'Un grenat dense relevé par une floraison ivoire graphique.'},
  {id:'sienne',name:'Sienne',cat:'Signature florale',cutout:'cutouts/sienne.png',detail:'Broderie.jpeg',desc:'Écru naturel et rouge terre : une chaleur douce et solaire.'},
  {id:'petale',name:'Pétale',cat:'Signature florale',cutout:'cutouts/petale.png',detail:'Broderie.png',desc:'Rose poudré, broderie délicate et cœur floral blanc.'},
  {id:'emeraude',name:'Émeraude',cat:'Signature florale',cutout:'cutouts/emeraude.png',detail:'IMG_6331.png',desc:'Vert profond et dessin ivoire, inspiré des jardins nocturnes.'},
  {id:'terre',name:'Terre',cat:'Signature florale',cutout:'cutouts/terre.png',detail:'IMG_6334.png',desc:'Brun minéral, volume oversize et contraste crème.'},
  {id:'mirage',name:'Mirage',cat:'Capsule graphique',cutout:'cutouts/mirage.png',detail:'IMG_6498.png',desc:'Une traversée rétro-futuriste entre dunes et lumière.'},
  {id:'riviera',name:'Riviera',cat:'Capsule graphique',cutout:'cutouts/riviera.png',detail:'IMG_6499.png',desc:'Agrumes, azur et aquarelle : l’été à même la peau.'},
  {id:'horizon',name:'Horizon',cat:'Capsule graphique',cutout:'cutouts/horizon.png',detail:'IMG_6500.png',desc:'Un paysage suspendu au coucher du soleil.'},
  {id:'oasis',name:'Oasis',cat:'Capsule graphique',cutout:'cutouts/oasis.png',detail:'IMG_6501.png',desc:'Couleurs franches et architecture solaire.'},
  {id:'azur',name:'Azur',cat:'Capsule graphique',cutout:'cutouts/azur.png',detail:'IMG_7426.jpeg',desc:'Palmiers, eau claire et lignes souples pour un ailleurs immédiat.'}
];

const PRICE = 27.99;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const assetUrl = name => window.__ORA_ASSETS?.[name] || `assets/${name}`;
let featuredIndex = 0;
let featuredSize = 'M';
let productPageSize = 'M';
let activeProductIndex = 0;
let cart = loadCart();
let toastTimer;

function loadCart(){
  try{return JSON.parse(localStorage.getItem('ora-cart') || '[]')}catch{return []}
}
function saveCart(){
  try{localStorage.setItem('ora-cart',JSON.stringify(cart))}catch{}
  updateCartBadges();
}
function money(value){return value.toLocaleString('fr-FR',{style:'currency',currency:'EUR'})}
function totalQuantity(){return cart.reduce((sum,item)=>sum+item.qty,0)}
function cartTotal(){return cart.reduce((sum,item)=>sum+(PRICE*item.qty),0)}
function showToast(message){const toast=$('.toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300)}

document.body.classList.add('loaded');
setTimeout(()=>$('.loader')?.classList.add('done'),1850);

const dot=$('.cursor-dot'), ring=$('.cursor-ring');
let mouseX=0,mouseY=0,ringX=0,ringY=0;
window.addEventListener('mousemove',event=>{
  mouseX=event.clientX;mouseY=event.clientY;
  if(dot)dot.style.transform=`translate(${mouseX-3}px,${mouseY-3}px)`;
});
(function cursorLoop(){
  ringX+=(mouseX-ringX)*.14;ringY+=(mouseY-ringY)*.14;
  if(ring)ring.style.transform=`translate(${ringX-17}px,${ringY-17}px)`;
  requestAnimationFrame(cursorLoop);
})();
document.addEventListener('mouseover',event=>{if(event.target.closest('a,button,[data-tilt],.product-card'))ring?.classList.add('hover')});
document.addEventListener('mouseout',event=>{if(event.target.closest('a,button,[data-tilt],.product-card'))ring?.classList.remove('hover')});

function setupTilts(){
  $$('[data-tilt]').forEach(card=>{
    if(card.dataset.tiltReady)return;
    card.dataset.tiltReady='true';
    card.addEventListener('mousemove',event=>{
      const image=card.querySelector('img');if(!image)return;
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
      image.style.transform=`perspective(1000px) rotateY(${x*12}deg) rotateX(${-y*10}deg) translateZ(25px)`;
    });
    card.addEventListener('mouseleave',()=>{const image=card.querySelector('img');if(image)image.style.transform=''});
  });
}
setupTilts();

const openPanel=panel=>{$(panel)?.classList.add('open');$('.scrim')?.classList.add('open');document.body.style.overflow='hidden'};
const closePanels=()=>{$$('.menu-panel,.cart-panel,.scrim').forEach(element=>element.classList.remove('open'));document.body.style.overflow=''};
$('.menu-toggle').onclick=()=>openPanel('.menu-panel');
$('.cart-toggle').onclick=()=>navigate('cart');
$('.cart-close').onclick=closePanels;
$('.scrim').onclick=closePanels;
$$('.menu-panel a').forEach(link=>link.addEventListener('click',closePanels));

const grid=$('.product-grid');
products.forEach((product,index)=>{
  const article=document.createElement('article');
  article.className='product-card';
  article.dataset.product=product.id;
  article.innerHTML=`<span class="card-num">${String(index+1).padStart(2,'0')} / 12</span><button class="card-add" aria-label="Ajouter ${product.name}">+</button><img loading="lazy" src="${assetUrl(product.cutout)}" alt="T-shirt ØRA ${product.name} détouré"><div class="card-info"><div><small>${product.cat.toUpperCase()}</small><h4>${product.name}</h4></div><span>${money(PRICE)}</span></div>`;
  article.addEventListener('click',event=>{
    if(event.target.closest('.card-add'))addProduct(product.id,featuredSize);
    else navigate(`product/${product.id}`);
  });
  grid.append(article);
});

function renderFeatured(){
  const product=products[featuredIndex],image=$('.viewer-image');
  image.style.opacity='0';image.style.transform='scale(.92) rotateY(12deg)';
  setTimeout(()=>{image.src=assetUrl(product.cutout);image.alt=`T-shirt ØRA ${product.name} détouré`;image.style.opacity='1';image.style.transform=''},220);
  $('.viewer-index').textContent=String(featuredIndex+1).padStart(2,'0');
  $('.viewer-category').textContent=product.cat.toUpperCase();
  $('.viewer-name').textContent=product.name;
  $('.viewer-description').textContent=product.desc;
  $('.progress i').style.width=`${((featuredIndex+1)/products.length)*100}%`;
}
$('.next').onclick=()=>{featuredIndex=(featuredIndex+1)%products.length;renderFeatured()};
$('.prev').onclick=()=>{featuredIndex=(featuredIndex-1+products.length)%products.length;renderFeatured()};
$$('.size-picker button').forEach(button=>button.onclick=()=>{
  $$('.size-picker button').forEach(item=>item.classList.remove('active'));
  button.classList.add('active');featuredSize=button.textContent;
});
$('.add-to-cart').onclick=()=>addProduct(products[featuredIndex].id,featuredSize);
$('.view-product').onclick=()=>navigate(`product/${products[featuredIndex].id}`);

function addProduct(productId,size){
  const existing=cart.find(item=>item.productId===productId&&item.size===size);
  if(existing)existing.qty+=1;else cart.push({productId,size,qty:1});
  saveCart();renderCartPage();showToast(`${products.find(p=>p.id===productId).name} — taille ${size} ajouté au panier`);
}
function updateCartBadges(){
  $$('.cart-toggle sup,.cart-page-count').forEach(element=>element.textContent=totalQuantity());
}

function renderProductPage(productId){
  const index=products.findIndex(product=>product.id===productId);
  activeProductIndex=index<0?0:index;
  const product=products[activeProductIndex];
  $('.product-page-count').textContent=`${String(activeProductIndex+1).padStart(2,'0')} / 12`;
  $('.product-page-cat').textContent=product.cat.toUpperCase();
  $('.product-page-name').textContent=product.name;
  $('.product-page-desc').textContent=product.desc;
  const image=$('.product-page-image');image.src=assetUrl(product.cutout);image.alt=`T-shirt ØRA ${product.name} détouré`;
  productPageSize='M';
  $$('.product-size-picker button').forEach(button=>button.classList.toggle('active',button.textContent==='M'));
  document.title=`ØRA ${product.name} — 27,99 €`;
}
$$('.product-size-picker button').forEach(button=>button.onclick=()=>{
  $$('.product-size-picker button').forEach(item=>item.classList.remove('active'));
  button.classList.add('active');productPageSize=button.textContent;
});
$('.product-add').onclick=()=>addProduct(products[activeProductIndex].id,productPageSize);
$('.product-previous').onclick=()=>navigate(`product/${products[(activeProductIndex-1+products.length)%products.length].id}`);
$('.product-next').onclick=()=>navigate(`product/${products[(activeProductIndex+1)%products.length].id}`);
$('.product-page-visual').addEventListener('mousemove',event=>{
  const visual=event.currentTarget,image=$('.product-page-image'),rect=visual.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
  image.style.transform=`rotateY(${x*10}deg) rotateX(${-y*7}deg) translateZ(30px)`;
});
$('.product-page-visual').addEventListener('mouseleave',()=>$('.product-page-image').style.transform='');

function renderCartPage(){
  updateCartBadges();
  const container=$('.cart-page-items');
  if(!cart.length){
    container.innerHTML='<div class="cart-page-empty"><span>PANIER VIDE</span><h2>Il reste de la place pour votre aura.</h2><button class="route-back" data-route-home>EXPLORER LA COLLECTION →</button></div>';
  }else{
    container.innerHTML=cart.map((item,index)=>{
      const product=products.find(p=>p.id===item.productId);
      return `<article class="cart-item"><div class="cart-item-visual"><img src="${assetUrl(product.cutout)}" alt="${product.name}"></div><div><h3>${product.name}</h3><p>TAILLE ${item.size} · COUPE OVERSIZE</p><div class="cart-item-actions"><div class="qty-control"><button data-qty="minus" data-index="${index}">−</button><span>${item.qty}</span><button data-qty="plus" data-index="${index}">+</button></div><button class="remove-item" data-remove="${index}">Supprimer</button></div></div><strong class="cart-item-price">${money(PRICE*item.qty)}</strong></article>`;
    }).join('');
  }
  $('.summary-subtotal').textContent=money(cartTotal());
  $('.summary-total strong').textContent=money(cartTotal());
  renderCheckoutSummary();
}
$('.cart-page-items').addEventListener('click',event=>{
  const qty=event.target.closest('[data-qty]'),remove=event.target.closest('[data-remove]');
  if(qty){const index=+qty.dataset.index;cart[index].qty+=qty.dataset.qty==='plus'?1:-1;if(cart[index].qty<=0)cart.splice(index,1);saveCart();renderCartPage()}
  if(remove){cart.splice(+remove.dataset.remove,1);saveCart();renderCartPage()}
  if(event.target.closest('[data-route-home]'))navigate('collection');
});
$('.empty-cart').onclick=()=>{cart=[];saveCart();renderCartPage();showToast('Le panier a été vidé')};
$('.go-checkout').onclick=()=>{if(cart.length)navigate('checkout');else showToast('Votre panier est vide')};

function renderCheckoutSummary(){
  $('.checkout-items').innerHTML=cart.map(item=>{
    const product=products.find(p=>p.id===item.productId);
    return `<div class="checkout-summary-row"><img src="${assetUrl(product.cutout)}" alt="${product.name}"><div><h4>${product.name}</h4><p>TAILLE ${item.size} · QTÉ ${item.qty}</p></div><strong>${money(PRICE*item.qty)}</strong></div>`;
  }).join('');
  $('.checkout-total strong').textContent=money(cartTotal());
}
$('.checkout-form').onsubmit=event=>{
  event.preventDefault();
  if(!cart.length){showToast('Votre panier est vide');navigate('collection');return}
  cart=[];saveCart();renderCartPage();$('.order-confirmation').classList.add('open');
};

function navigate(route){
  closePanels();
  const target=`#${route}`;
  if(location.hash===target){router()}else location.hash=route;
}
function router(){
  const route=decodeURIComponent(location.hash.replace(/^#/,''));
  const isProduct=route.startsWith('product/'),isCart=route==='cart',isCheckout=route==='checkout';
  const isSpecial=isProduct||isCart||isCheckout;
  $('.home-page').classList.toggle('route-hidden',isSpecial);
  $('footer').classList.toggle('route-hidden',isSpecial);
  $$('.route-page').forEach(page=>page.classList.remove('active'));
  if(isProduct){$('.product-page').classList.add('active');renderProductPage(route.split('/')[1]);scrollTo({top:0})}
  else if(isCart){$('.cart-page').classList.add('active');renderCartPage();document.title='Votre panier — ØRA';scrollTo({top:0})}
  else if(isCheckout){$('.checkout-page').classList.add('active');renderCheckoutSummary();document.title='Finaliser la commande — ØRA';scrollTo({top:0})}
  else{document.title='ØRA — Wear the moment';setTimeout(()=>{if(route&&document.getElementById(route))document.getElementById(route).scrollIntoView()},0)}
}
window.addEventListener('hashchange',router);
$$('[data-route-home]').forEach(button=>button.onclick=()=>{$('.order-confirmation').classList.remove('open');navigate('collection')});
$$('[data-route-cart]').forEach(button=>button.onclick=()=>navigate('cart'));
$('.checkout')?.addEventListener('click',()=>navigate('checkout'));

$('.newsletter form').onsubmit=event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.textContent='BIENVENUE DANS L’ORBE ✓';event.currentTarget.querySelector('input').value=''};
$('.to-top').onclick=()=>{navigate('top');scrollTo({top:0,behavior:'smooth'})};
$('.sound-toggle').onclick=event=>{event.currentTarget.classList.toggle('active');event.currentTarget.setAttribute('aria-label',event.currentTarget.classList.contains('active')?'Désactiver l’ambiance':'Activer l’ambiance');showToast(event.currentTarget.classList.contains('active')?'Ambiance visuelle activée':'Ambiance visuelle désactivée')};

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'})}),{threshold:.12});
$$('.section-head,.manifesto-text,.product-card,.story-card,.newsletter h2').forEach(element=>observer.observe(element));
window.addEventListener('scroll',()=>{
  if($('.home-page').classList.contains('route-hidden'))return;
  const y=scrollY;
  $('.hero-type').style.transform=`translate(-52%,calc(-48% + ${y*.12}px))`;
  $('.hero-product').style.transform=`translateY(${y*.07}px) scale(${Math.max(.75,1-y/5000)})`;
  $('.floating-mark').style.transform=`rotate(${15+y*.015}deg)`;
},{passive:true});

updateCartBadges();renderCartPage();renderFeatured();router();
