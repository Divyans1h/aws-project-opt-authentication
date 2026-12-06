const base = document.body.dataset.depth === '1' ? '../' : './';
const categories = [
  {slug:'earphones',name:'Earphones',emoji:'🎧',sub:'Wireless audio & everyday listening'},
  {slug:'electronics',name:'Electronics',emoji:'⚡',sub:'Smart devices and essentials'},
  {slug:'googleclothes',name:'Clothing',emoji:'👕',sub:'Fresh fits for every day'},
  {slug:'googlemusic',name:'Music',emoji:'🎵',sub:'Sound, playlists and accessories'},
  {slug:'googlepay',name:'Google Pay',emoji:'💳',sub:'Simple and secure payments'}
];
const catalog = {
 earphones:[['Aura Buds Pro','₹3,499','₹4,999','4.8','Premium ANC · 30h battery','https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf?auto=format&fit=crop&w=700&q=85','BESTSELLER'],['Pulse Wireless','₹1,899','₹2,499','4.6','Deep bass · Fast charge','https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=85','NEW'],['Studio Headphones','₹5,299','₹6,999','4.7','Over-ear comfort · Hi-Fi sound','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85','TOP PICK'],['Mini Pods','₹999','₹1,499','4.4','Compact case · Touch controls','https://images.unsplash.com/photo-1606400082777-7a0f7f3f7f4d?auto=format&fit=crop&w=700&q=85','DEAL']],
 electronics:[['Smart Watch X','₹4,999','₹6,499','4.7','Health tracking · AMOLED display','https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85','POPULAR'],['Pocket Speaker','₹2,299','₹3,299','4.6','Portable · 12h playtime','https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=85','NEW'],['Smart Camera','₹3,799','₹4,999','4.5','Sharp photos · Easy sharing','https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85','TRENDING'],['Tablet Air','₹19,999','₹24,999','4.8','Bright display · Lightweight','https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=700&q=85','TOP PICK']],
 googleclothes:[['Everyday Hoodie','₹1,499','₹2,199','4.6','Soft cotton blend · Relaxed fit','https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=85','POPULAR'],['Classic Sneakers','₹2,799','₹3,999','4.7','Clean look · All-day comfort','https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85','NEW'],['Weekend Tee','₹799','₹1,199','4.5','Everyday essential · Easy fit','https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85','DEAL'],['Streetwear Jacket','₹3,499','₹4,799','4.8','Layer-ready · Modern style','https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=85','TRENDING']],
 googlemusic:[['Vinyl Essentials','₹1,299','₹1,799','4.8','Warm sound · Collectors edition','https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=700&q=85','FEATURED'],['Music On-the-Go','₹1,999','₹2,799','4.6','Portable listening · Easy carry','https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=85','NEW'],['Concert Tee','₹999','₹1,499','4.5','Music-inspired · Soft cotton','https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=700&q=85','DEAL'],['Retro Player','₹2,499','₹3,299','4.7','Retro style · Rechargeable','https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=700&q=85','TOP PICK']],
 googlepay:[['Gift Card ₹500','₹500','₹500','4.9','Instant digital gift · No expiry shown','https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=700&q=85','GIFT'],['Gift Card ₹1,000','₹1,000','₹1,000','4.9','Digital gifting made easy','https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=700&q=85','POPULAR'],['Gift Card ₹2,000','₹2,000','₹2,000','4.8','A little extra joy to share','https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=700&q=85','GIFT'],['Payment Guide','Free','—','4.8','Learn how digital payments work','https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=700&q=85','GUIDE']]
};
let activeCategory=document.body.dataset.category||'all';
let cart=JSON.parse(localStorage.getItem('storeCart')||'[]');let likes=JSON.parse(localStorage.getItem('storeLikes')||'[]');
const el=id=>document.getElementById(id);const money=n=>n==='Free'?'Free':n;
function allProducts(){return Object.entries(catalog).flatMap(([cat,items])=>items.map((p,i)=>({id:cat+'-'+i,cat,name:p[0],price:p[1],old:p[2],rating:p[3],desc:p[4],image:p[5],tag:p[6]})))}
function productCards(list){return list.map(p=>`<article class="product-card"><div class="product-img"><img loading="lazy" src="${p.image}" alt="${p.name}"><span class="tag">${p.tag}</span><button class="wish ${likes.includes(p.id)?'liked':''}" aria-label="Wishlist" onclick="toggleLike('${p.id}')">${likes.includes(p.id)?'♥':'♡'}</button></div><div class="rating">★★★★★ <span>${p.rating} · reviews</span></div><h3>${p.name}</h3><div class="price-row"><span class="price">${p.price}</span><span class="old-price">${p.old}</span></div><button class="add-btn" onclick="addCart('${p.id}')">＋ Add to cart</button><button class="add-btn" style="margin-top:6px;color:#6e7686;border:0" onclick="showProduct('${p.id}')">Quick view</button></article>`).join('')}
function getProduct(id){return allProducts().find(p=>p.id===id)}
function renderProducts(){let list=activeCategory==='all'?allProducts():catalog[activeCategory].map((p,i)=>({id:activeCategory+'-'+i,cat:activeCategory,name:p[0],price:p[1],old:p[2],rating:p[3],desc:p[4],image:p[5],tag:p[6]}));const search=(el('searchInput')?.value||'').toLowerCase();list=list.filter(p=>`${p.name} ${p.desc}`.toLowerCase().includes(search));if(el('productGrid'))el('productGrid').innerHTML=productCards(list);if(el('productCount'))el('productCount').textContent=`Showing ${list.length} products`}
function renderHome(){if(!el('homeProducts'))return;el('homeProducts').innerHTML=productCards(allProducts().slice(0,8));el('categoryTiles').innerHTML=categories.map(c=>`<a class="category-tile" href="${c.slug}/index.html"><div class="emoji">${c.emoji}</div><strong>${c.name}</strong><small>Explore collection</small></a>`).join('')}
function saveCart(){localStorage.setItem('storeCart',JSON.stringify(cart));renderCart();updateCartCount()}
function addCart(id){const p=getProduct(id);if(!p)return;const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();toast(`${p.name} added to cart`)}
function toggleLike(id){likes=likes.includes(id)?likes.filter(x=>x!==id):[...likes,id];localStorage.setItem('storeLikes',JSON.stringify(likes));renderProducts();renderHome()}
function updateCartCount(){const n=cart.reduce((s,x)=>s+x.qty,0);if(el('cartCount'))el('cartCount').textContent=n}
function renderCart(){if(!el('cartItems'))return;if(!cart.length){el('cartItems').innerHTML='<div class="empty">Your cart is empty.<br>Find something you love ✨</div>';el('cartTotal').textContent='₹0';return}el('cartItems').innerHTML=cart.map(x=>{let p=getProduct(x.id);return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div style="flex:1"><h4>${p.name}</h4><small>${p.price}</small><div class="qty"><button onclick="changeQty('${x.id}',-1)">−</button><span>${x.qty}</span><button onclick="changeQty('${x.id}',1)">＋</button><button style="margin-left:7px;color:#bd5570" onclick="removeCart('${x.id}')">Remove</button></div></div></div>`}).join('');const total=cart.reduce((sum,x)=>sum+Number(getProduct(x.id).price.replace(/[₹,]/g,'')||0)*x.qty,0);el('cartTotal').textContent='₹'+total.toLocaleString('en-IN')}
function changeQty(id,d){let x=cart.find(x=>x.id===id);if(x){x.qty+=d;if(x.qty<1)cart=cart.filter(y=>y.id!==id);saveCart()}}
function removeCart(id){cart=cart.filter(x=>x.id!==id);saveCart()}
function openCart(){el('overlay').classList.add('open');el('cartDrawer').classList.add('open')};function closeCart(){el('overlay').classList.remove('open');el('cartDrawer').classList.remove('open')}
function toast(text){let t=el('toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function showProduct(id){let p=getProduct(id);if(!p)return;el('modalContent').innerHTML=`<img src="${p.image}" alt="${p.name}"><div class="modal-content"><button class="close-modal" onclick="closeModal()">×</button><div class="rating">★★★★★ <span>${p.rating}</span></div><h2>${p.name}</h2><div class="price-row"><strong class="price">${p.price}</strong><span class="old-price">${p.old}</span></div><p>${p.desc}. Thoughtfully selected for everyday use. Check product details and add it to your cart.</p><button class="primary" onclick="addCart('${p.id}');closeModal()">Add to cart</button></div>`;el('productModal').classList.add('open')}
function closeModal(){el('productModal').classList.remove('open')}
function init(){renderHome();renderProducts();renderCart();updateCartCount();if(el('searchInput'))el('searchInput').addEventListener('input',()=>{renderProducts();if(el('homeProducts')){let search=el('searchInput').value.toLowerCase();el('homeProducts').innerHTML=productCards(allProducts().filter(p=>(p.name+' '+p.desc).toLowerCase().includes(search)).slice(0,8))}});if(el('sortSelect'))el('sortSelect').addEventListener('change',()=>{let products=allProducts();if(activeCategory!=='all')products=products.filter(p=>p.cat===activeCategory);if(el('productGrid')){if(el('sortSelect').value==='low')products.sort((a,b)=>parseInt(a.price.replace(/\D/g,''))-parseInt(b.price.replace(/\D/g,'')));if(el('sortSelect').value==='high')products.sort((a,b)=>parseInt(b.price.replace(/\D/g,''))-parseInt(a.price.replace(/\D/g,'')));el('productGrid').innerHTML=productCards(products)}})}

// ---------------- CloudCart email OTP authentication ----------------
const AUTH_API = '/api';
let pendingOtpEmail = '';
let authUser = null;

function authMarkup() {
  const actions = document.querySelector('.header-actions');
  if (actions && !document.getElementById('authTrigger')) {
    const button = document.createElement('button');
    button.id = 'authTrigger';
    button.className = 'auth-trigger';
    button.type = 'button';
    button.textContent = 'Sign in';
    button.addEventListener('click', () => openAuth(authUser ? 'account' : 'login'));
    actions.prepend(button);
  }
  if (!document.getElementById('authModal')) {
    const modal = document.createElement('div');
    modal.id = 'authModal';
    modal.className = 'auth-modal';
    modal.innerHTML = '<section class="auth-panel" role="dialog" aria-modal="true" aria-labelledby="authTitle"><div class="auth-close-row"><button class="close-modal" type="button" aria-label="Close" id="authClose">×</button></div><div id="authContent"></div></section>';
    modal.addEventListener('click', e => { if (e.target === modal) closeAuth(); });
    document.body.appendChild(modal);
    document.getElementById('authClose').addEventListener('click', closeAuth);
  }
  refreshAuthButton();
  checkCurrentUser();
}

function openAuth(view='login') {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.classList.add('open');
  renderAuth(view);
}

function closeAuth() {
  document.getElementById('authModal')?.classList.remove('open');
}

function authMessage(message='', type='') {
  const box = document.getElementById('authMessage');
  if (box) { box.textContent = message; box.className = `auth-message ${type}`; }
}

function renderAuth(view) {
  const content = document.getElementById('authContent');
  if (!content) return;
  if (view === 'register') {
    content.innerHTML = `<h2 id="authTitle">Create your account</h2><p class="auth-subtitle">Register with CloudCart. We will email you a one-time password to verify your email.</p><form id="registerForm"><label class="auth-field">Full name<input name="full_name" autocomplete="name" required></label><label class="auth-field">Username<input name="username" autocomplete="username" required></label><label class="auth-field">Email address<input name="email" type="email" autocomplete="email" required></label><label class="auth-field">Password<input name="password" type="password" minlength="8" autocomplete="new-password" required></label><button class="primary auth-submit" type="submit">Create account and send OTP</button></form><p id="authMessage" class="auth-message" role="status"></p><p class="auth-switch">Already registered? <button class="auth-link" id="showLogin" type="button">Sign in</button></p>`;
    document.getElementById('registerForm').addEventListener('submit', submitRegistration);
    document.getElementById('showLogin').addEventListener('click', () => renderAuth('login'));
  } else if (view === 'otp') {
    content.innerHTML = `<h2 id="authTitle">Verify your email</h2><p class="auth-subtitle">Enter the 6-digit code sent to <strong>${escapeHtml(pendingOtpEmail)}</strong>. The code expires in 5 minutes.</p><form id="otpForm"><label class="auth-field">6-digit OTP<input name="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="primary auth-submit" type="submit">Verify OTP</button></form><p id="authMessage" class="auth-message" role="status"></p><p class="auth-switch"><button class="auth-link" id="backToLogin" type="button">Back to sign in</button></p>`;
    document.getElementById('otpForm').addEventListener('submit', submitOtp);
    document.getElementById('backToLogin').addEventListener('click', () => renderAuth('login'));
  } else if (view === 'account') {
    content.innerHTML = `<h2 id="authTitle">Your account</h2><p class="auth-subtitle">Signed in as <strong>${escapeHtml(authUser?.full_name || authUser?.email || '')}</strong></p><p class="auth-subtitle">Email: ${escapeHtml(authUser?.email || '')}</p><button class="primary auth-submit" id="logoutButton" type="button">Sign out</button><p id="authMessage" class="auth-message" role="status"></p>`;
    document.getElementById('logoutButton').addEventListener('click', logoutUser);
  } else {
    content.innerHTML = `<h2 id="authTitle">Welcome back</h2><p class="auth-subtitle">Sign in to your CloudCart account.</p><form id="loginForm"><label class="auth-field">Email address<input name="email" type="email" autocomplete="email" required></label><label class="auth-field">Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary auth-submit" type="submit">Sign in</button></form><p id="authMessage" class="auth-message" role="status"></p><p class="auth-switch">New to CloudCart? <button class="auth-link" id="showRegister" type="button">Create an account</button></p>`;
    document.getElementById('loginForm').addEventListener('submit', submitLogin);
    document.getElementById('showRegister').addEventListener('click', () => renderAuth('register'));
  }
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

async function authRequest(path, payload, method='POST') {
  const response = await fetch(`${AUTH_API}${path}`, {
    method,
    credentials: 'same-origin',
    headers: payload ? {'Content-Type':'application/json'} : {},
    body: payload ? JSON.stringify(payload) : undefined
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || result.message || `Request failed (${response.status})`);
  return result;
}

async function submitRegistration(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = 'Sending OTP...';
  try {
    const result = await authRequest('/register', payload);
    pendingOtpEmail = payload.email.trim().toLowerCase();
    renderAuth('otp');
    authMessage(result.message || 'OTP sent. Check your email.', 'success');
  } catch (error) { authMessage(error.message, 'error'); }
  finally { if (button.isConnected) { button.disabled = false; button.textContent = 'Create account and send OTP'; } }
}

async function submitOtp(event) {
  event.preventDefault();
  const otp = new FormData(event.currentTarget).get('otp').trim();
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = 'Verifying...';
  try {
    const result = await authRequest('/verify-otp', {email: pendingOtpEmail, otp});
    renderAuth('login');
    authMessage(result.message || 'Email verified. Please sign in.', 'success');
  } catch (error) { authMessage(error.message, 'error'); }
  finally { if (button.isConnected) { button.disabled = false; button.textContent = 'Verify OTP'; } }
}

async function submitLogin(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = 'Signing in...';
  try {
    const result = await authRequest('/login', payload);
    authUser = result.user;
    refreshAuthButton();
    renderAuth('account');
    toast('Welcome to CloudCart');
  } catch (error) { authMessage(error.message, 'error'); }
  finally { if (button.isConnected) { button.disabled = false; button.textContent = 'Sign in'; } }
}

async function checkCurrentUser() {
  try {
    const result = await authRequest('/me', null, 'GET');
    authUser = result.user || null;
  } catch (_) { authUser = null; }
  refreshAuthButton();
}

function refreshAuthButton() {
  const button = document.getElementById('authTrigger');
  if (button) button.textContent = authUser ? 'My account' : 'Sign in';
}

async function logoutUser() {
  try {
    await authRequest('/logout', {});
    authUser = null;
    refreshAuthButton();
    closeAuth();
    toast('You have signed out');
  } catch (error) { authMessage(error.message, 'error'); }
}


authMarkup();
window.openAuth=openAuth;
window.addCart=addCart;window.toggleLike=toggleLike;window.changeQty=changeQty;window.removeCart=removeCart;window.openCart=openCart;window.closeCart=closeCart;window.showProduct=showProduct;window.closeModal=closeModal;window.checkout=()=>toast('Checkout flow will connect to your Flask backend soon');init();
