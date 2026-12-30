/* ============================================================
   风尚服装商城 — 交互逻辑
   模块：轮播图 / 导航 / 分类筛选 / 搜索排序 / 视图切换 /
         购物车 / 收藏 / 详情 / 登录注册 / 秒杀 / FAQ /
         悬浮栏 / 主题切换 / 表单校验
   ============================================================ */

/* ============ 0. 工具函数 ============ */

function $(id) { return document.getElementById(id); }

/** HTML 转义，防止 XSS */
function esc(str) {
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function load(key, def) {
    try {
        var raw = localStorage.getItem(key);
        return raw === null ? def : JSON.parse(raw);
    } catch (e) { return def; }
}

function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 静默失败 */ }
}

/** 防抖：连续触发时只在停止 delay 毫秒后执行一次 */
function debounce(fn, delay) {
    var timer = null;
    return function () {
        var ctx = this, args = arguments;
        clearTimeout(timer);
        timer = setTimeout(function () { fn.apply(ctx, args); }, delay);
    };
}

var KEYS = { cart: 'fs_cart', wish: 'fs_wish', stock: 'fs_stock', theme: 'fs_theme', user: 'fs_user', users: 'fs_users' };


/* ============ 1. 商品数据 ============ */

var products = [
    { id: 1,  name: '羊毛混纺大衣',   cat: '风衣大衣', sizes: ['S','M','L'],      colors: ['驼色'],     stock: 120, price: 899,  sales: 328, img: 'imag/p1.jpg',  tag: '热销',
      desc: '采用羊毛与聚酯纤维混纺面料，兼顾保暖与挺括度，秋冬通勤与约会皆宜。' },
    { id: 2,  name: '双排扣长款风衣', cat: '风衣大衣', sizes: ['S','M','L','XL'], colors: ['藏青'],     stock: 86,  price: 1099, sales: 215, img: 'imag/p2.jpg',  tag: '新品',
      desc: '经典双排扣设计，长款廓形修饰身形，防风面料，适合多种场合。' },
    { id: 3,  name: '纯棉条纹衬衫',   cat: '衬衫',     sizes: ['M','L','XL'],     colors: ['蓝白条纹'], stock: 85,  price: 259,  sales: 512, img: 'imag/p3.jpg',  tag: '热销',
      desc: '100% 纯棉面料，透气亲肤，经典蓝白条纹设计，单穿或内搭都合适。' },
    { id: 4,  name: '雪纺白衬衫',     cat: '衬衫',     sizes: ['S','M','L'],      colors: ['白色'],     stock: 140, price: 199,  sales: 276, img: 'imag/p4.jpg',  tag: '',
      desc: '轻薄雪纺面料，垂坠感好，简洁白色款式，职场与日常都百搭。' },
    { id: 5,  name: '高腰阔腿裤',     cat: '裤装',     sizes: ['S','M','L'],      colors: ['黑色'],     stock: 200, price: 399,  sales: 403, img: 'imag/p5.jpg',  tag: '热销',
      desc: '高腰剪裁拉长腿部线条，阔腿版型修饰身形，四季百搭。' },
    { id: 6,  name: '直筒牛仔裤',     cat: '裤装',     sizes: ['M','L','XL'],     colors: ['蓝色'],     stock: 165, price: 329,  sales: 298, img: 'imag/p6.jpg',  tag: '',
      desc: '经典直筒版型，优质牛仔面料，耐磨舒适，休闲必备单品。' },
    { id: 7,  name: '轻奢羊绒围巾',   cat: '配饰',     sizes: ['均码'],           colors: ['酒红'],     stock: 60,  price: 459,  sales: 187, img: 'imag/p7.jpg',  tag: '新品',
      desc: '精选羊绒材质，柔软亲肤，酒红配色提升整体气质，送礼自用皆宜。' },
    { id: 8,  name: '羊毛针织衫',     cat: '针织',     sizes: ['S','M','L','XL'], colors: ['米白'],     stock: 112, price: 369,  sales: 254, img: 'imag/p8.jpg',  tag: '',
      desc: '柔软羊毛针织，贴身舒适，米白色调温柔百搭，秋冬打底首选。' },
    { id: 9,  name: '休闲运动卫衣',   cat: '卫衣',     sizes: ['M','L','XL'],     colors: ['灰色'],     stock: 150, price: 329,  sales: 341, img: 'imag/p9.jpg',  tag: '热销',
      desc: '宽松版型配合柔软面料，运动与日常休闲都能轻松驾驭。' },
    { id: 10, name: '真皮通勤包',     cat: '配饰',     sizes: ['均码'],           colors: ['黑色'],     stock: 45,  price: 699,  sales: 96,  img: 'imag/p10.jpg', tag: '',
      desc: '头层牛皮制作，容量充足，简约黑色款式，通勤出行实用之选。' }
];

/** 秒杀商品（折扣价） */
var flashItems = [
    { id: 1, discount: 0.5 },
    { id: 3, discount: 0.6 },
    { id: 5, discount: 0.7 },
    { id: 9, discount: 0.6 }
];

function findProduct(id) {
    for (var i = 0; i < products.length; i++) {
        if (products[i].id === id) { return products[i]; }
    }
    return null;
}

/* ---------- 库存（持久化） ---------- */
var stockMap = load(KEYS.stock, {});

function getStock(id) {
    if (stockMap[id] !== undefined) { return stockMap[id]; }
    var p = findProduct(id);
    return p ? p.stock : 0;
}

function setStock(id, n) {
    stockMap[id] = n < 0 ? 0 : n;
    save(KEYS.stock, stockMap);
}


/* ============ 2. 轮播图 ============ */

var carousel = document.querySelector('.carousel');
var slides = document.querySelectorAll('.carousel-slide');
var dots = document.querySelectorAll('.dot');
var prevBtn = document.querySelector('.carousel-prev');
var nextBtn = document.querySelector('.carousel-next');

var totalSlides = slides.length;
var currentIndex = 0;
var autoTimer = null;
var AUTO_INTERVAL = 4000;

function showSlide(index) {
    if (index >= totalSlides) { index = 0; }
    if (index < 0) { index = totalSlides - 1; }

    for (var i = 0; i < totalSlides; i++) { slides[i].classList.remove('active'); }
    slides[index].classList.add('active');

    for (var j = 0; j < dots.length; j++) {
        dots[j].classList.remove('active');
        dots[j].setAttribute('aria-selected', 'false');
    }
    dots[index].classList.add('active');
    dots[index].setAttribute('aria-selected', 'true');

    currentIndex = index;
}

function nextSlide() { showSlide(currentIndex + 1); }
function prevSlide() { showSlide(currentIndex - 1); }

function stopAutoPlay() {
    if (autoTimer !== null) { clearInterval(autoTimer); autoTimer = null; }
}

function startAutoPlay() {
    stopAutoPlay();
    autoTimer = setInterval(nextSlide, AUTO_INTERVAL);
}

function resetAutoPlay() { stopAutoPlay(); startAutoPlay(); }

prevBtn.addEventListener('click', function () { prevSlide(); resetAutoPlay(); });
nextBtn.addEventListener('click', function () { nextSlide(); resetAutoPlay(); });

for (var k = 0; k < dots.length; k++) {
    (function (idx) {
        dots[idx].addEventListener('click', function () { showSlide(idx); resetAutoPlay(); });
    })(k);
}

carousel.addEventListener('mouseenter', stopAutoPlay);
carousel.addEventListener('mouseleave', startAutoPlay);

carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevSlide(); resetAutoPlay(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); nextSlide(); resetAutoPlay(); }
});

startAutoPlay();


/* ============ 3. 导航 ============ */

var navLinks = document.querySelectorAll('.nav-link');
var navList = $('navList');
var menuToggle = $('menuToggle');

for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener('click', function (event) {
        var href = this.getAttribute('href');
        if (href.charAt(0) !== '#') { return; }

        event.preventDefault();
        var target = document.getElementById(href.substring(1));
        if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        closeMenu();
    });
}

function closeMenu() {
    navList.classList.remove('nav-list--open');
    menuToggle.setAttribute('aria-expanded', 'false');
}

menuToggle.addEventListener('click', function () {
    var open = navList.classList.toggle('nav-list--open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});


/* ============ 4. Toast ============ */

var toast = $('toast');
var toastTimer = null;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('toast--show');
    if (toastTimer !== null) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { toast.classList.remove('toast--show'); }, 2200);
}


/* ============ 5. 商品列表（分类 / 搜索 / 筛选 / 排序 / 视图） ============ */

var productTbody = $('productTbody');
var gridView = $('gridView');
var tableView = $('tableView');
var emptyState = $('emptyState');
var resultCount = $('resultCount');
var categoryNav = $('categoryNav');

var searchInput = $('searchInput');
var sizeFilter = $('sizeFilter');
var colorFilter = $('colorFilter');
var priceFilter = $('priceFilter');
var sortSelect = $('sortSelect');
var resetFilters = $('resetFilters');

var currentCat = '';
var currentView = 'table';

/** 按当前条件筛选并排序 */
function applyFilters() {
    var keyword = searchInput.value.trim().toLowerCase();
    var size = sizeFilter.value;
    var color = colorFilter.value;
    var price = priceFilter.value;
    var sort = sortSelect.value;

    var list = products.filter(function (p) {
        if (currentCat && p.cat !== currentCat) { return false; }
        if (keyword && p.name.toLowerCase().indexOf(keyword) === -1) { return false; }
        if (size && p.sizes.indexOf(size) === -1) { return false; }
        if (color && p.colors.indexOf(color) === -1) { return false; }
        if (price) {
            if (price === '0-300' && p.price >= 300) { return false; }
            if (price === '300-500' && (p.price < 300 || p.price > 500)) { return false; }
            if (price === '500+' && p.price <= 500) { return false; }
        }
        return true;
    });

    if (sort === 'price-asc') { list.sort(function (a, b) { return a.price - b.price; }); }
    else if (sort === 'price-desc') { list.sort(function (a, b) { return b.price - a.price; }); }
    else if (sort === 'stock-desc') { list.sort(function (a, b) { return getStock(b.id) - getStock(a.id); }); }
    else if (sort === 'sales-desc') { list.sort(function (a, b) { return b.sales - a.sales; }); }
    else if (sort === 'name-asc') { list.sort(function (a, b) { return a.name.localeCompare(b.name, 'zh-CN'); }); }

    return list;
}

/** 渲染表格视图 */
function renderTable(list) {
    var html = '';
    for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var stock = getStock(p.id);
        var wished = wishlist.indexOf(p.id) > -1;

        html += '<tr>' +
            '<td>' +
                '<div class="prod-cell">' +
                    '<img class="prod-thumb" src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
                    '<div>' +
                        '<button type="button" class="link-btn" data-act="detail" data-id="' + p.id + '">' + esc(p.name) + '</button>' +
                        (p.tag ? '<span class="tag tag--' + (p.tag === '新品' ? 'new' : 'hot') + '">' + p.tag + '</span>' : '') +
                    '</div>' +
                '</div>' +
            '</td>' +
            '<td><span class="cat-badge">' + esc(p.cat) + '</span></td>' +
            '<td>' + esc(p.sizes.join(' / ')) + '</td>' +
            '<td>' + esc(p.colors.join(' / ')) + '</td>' +
            '<td class="stock">' + stock + '</td>' +
            '<td class="price">¥' + p.price + '</td>' +
            '<td class="ops">' +
                '<button type="button" class="btn-cart" data-act="add" data-id="' + p.id + '"' + (stock <= 0 ? ' disabled' : '') + '>' +
                    (stock > 0 ? '加入购物车' : '已售罄') + '</button>' +
                '<button type="button" class="btn-wish' + (wished ? ' active' : '') + '" data-act="wish" data-id="' + p.id + '" ' +
                    'aria-label="' + (wished ? '取消收藏' : '收藏') + esc(p.name) + '">' + (wished ? '❤️' : '🤍') + '</button>' +
            '</td>' +
        '</tr>';
    }
    productTbody.innerHTML = html;
}

/** 渲染卡片视图 */
function renderGrid(list) {
    var html = '';
    for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var stock = getStock(p.id);
        var wished = wishlist.indexOf(p.id) > -1;

        html += '<article class="card">' +
            '<div class="card-img-wrap">' +
                '<img class="card-img" src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
                (p.tag ? '<span class="tag tag--' + (p.tag === '新品' ? 'new' : 'hot') + ' card-tag">' + p.tag + '</span>' : '') +
                '<button type="button" class="card-wish' + (wished ? ' active' : '') + '" data-act="wish" data-id="' + p.id + '" ' +
                    'aria-label="' + (wished ? '取消收藏' : '收藏') + '">' + (wished ? '❤️' : '🤍') + '</button>' +
            '</div>' +
            '<div class="card-body">' +
                '<span class="cat-badge">' + esc(p.cat) + '</span>' +
                '<h3 class="card-title">' +
                    '<button type="button" class="link-btn" data-act="detail" data-id="' + p.id + '">' + esc(p.name) + '</button>' +
                '</h3>' +
                '<p class="card-meta">' + esc(p.sizes.join(' / ')) + ' · ' + esc(p.colors.join(' / ')) + '</p>' +
                '<div class="card-foot">' +
                    '<span class="price">¥' + p.price + '</span>' +
                    '<span class="card-sales">已售 ' + p.sales + '</span>' +
                '</div>' +
                '<button type="button" class="btn-cart card-btn" data-act="add" data-id="' + p.id + '"' + (stock <= 0 ? ' disabled' : '') + '>' +
                    (stock > 0 ? '加入购物车' : '已售罄') + '</button>' +
            '</div>' +
        '</article>';
    }
    gridView.innerHTML = html;
}

/** 主渲染入口 */
function renderProducts() {
    var list = applyFilters();

    resultCount.textContent = '共 ' + list.length + ' 件商品' + (currentCat ? '（' + currentCat + '）' : '');

    if (list.length === 0) {
        productTbody.innerHTML = '';
        gridView.innerHTML = '';
        tableView.hidden = true;
        gridView.hidden = true;
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;
    renderTable(list);
    renderGrid(list);

    tableView.hidden = currentView !== 'table';
    gridView.hidden = currentView !== 'grid';
}

/** 切换视图 */
function switchView(view) {
    currentView = view;
    var btns = document.querySelectorAll('.view-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].getAttribute('data-view') === view);
    }
    renderProducts();
}

/** 重置全部筛选 */
function resetAllFilters() {
    searchInput.value = '';
    sizeFilter.value = '';
    colorFilter.value = '';
    priceFilter.value = '';
    sortSelect.value = 'default';
    currentCat = '';
    var chips = categoryNav.querySelectorAll('.cat-chip');
    for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('active', chips[i].getAttribute('data-cat') === '');
    }
    renderProducts();
}

searchInput.addEventListener('input', debounce(renderProducts, 250));
sizeFilter.addEventListener('change', renderProducts);
colorFilter.addEventListener('change', renderProducts);
priceFilter.addEventListener('change', renderProducts);
sortSelect.addEventListener('change', renderProducts);
resetFilters.addEventListener('click', resetAllFilters);
$('emptyReset').addEventListener('click', resetAllFilters);

/* 分类导航 */
categoryNav.addEventListener('click', function (event) {
    var chip = event.target.closest('.cat-chip');
    if (!chip) { return; }

    currentCat = chip.getAttribute('data-cat');
    var chips = categoryNav.querySelectorAll('.cat-chip');
    for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('active', chips[i] === chip);
    }
    renderProducts();
});

/* 视图切换 */
var viewBtns = document.querySelectorAll('.view-btn');
for (var v = 0; v < viewBtns.length; v++) {
    viewBtns[v].addEventListener('click', function () {
        switchView(this.getAttribute('data-view'));
    });
}


/* ============ 6. 购物车 ============ */

var cart = load(KEYS.cart, []);
var cartBadge = $('cartBadge');
var floatCartBadge = $('floatCartBadge');
var cartDrawer = $('cartDrawer');
var cartBody = $('cartBody');
var cartTotalPrice = $('cartTotalPrice');
var drawerMask = $('drawerMask');
var lastFocused = null;

function saveCart() { save(KEYS.cart, cart); }

function cartCount() {
    var n = 0;
    for (var i = 0; i < cart.length; i++) { n += cart[i].qty; }
    return n;
}

function addToCart(id, size, color) {
    var p = findProduct(id);
    if (!p) { return; }

    var stock = getStock(id);
    if (stock <= 0) { showToast('⚠️ 该商品已售罄'); return; }

    var item = null;
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === id && cart[i].size === size && cart[i].color === color) { item = cart[i]; break; }
    }

    if (item) { item.qty += 1; }
    else { cart.push({ id: id, size: size, color: color, qty: 1 }); }

    setStock(id, stock - 1);
    saveCart(); renderCart(); updateBadges(); renderProducts();
    showToast('✅ 已加入购物车：' + p.name);
}

function changeQty(index, delta) {
    var item = cart[index];
    if (!item) { return; }

    if (delta > 0) {
        if (getStock(item.id) <= 0) { showToast('⚠️ 库存不足'); return; }
        item.qty += 1;
        setStock(item.id, getStock(item.id) - 1);
    } else {
        if (item.qty <= 1) { removeItem(index); return; }
        item.qty -= 1;
        setStock(item.id, getStock(item.id) + 1);
    }

    saveCart(); renderCart(); updateBadges(); renderProducts();
}

function removeItem(index) {
    var item = cart[index];
    if (!item) { return; }
    setStock(item.id, getStock(item.id) + item.qty);
    cart.splice(index, 1);
    saveCart(); renderCart(); updateBadges(); renderProducts();
}

function clearCart() {
    if (cart.length === 0) { return; }
    for (var i = 0; i < cart.length; i++) {
        setStock(cart[i].id, getStock(cart[i].id) + cart[i].qty);
    }
    cart = [];
    saveCart(); renderCart(); updateBadges(); renderProducts();
    showToast('🗑️ 购物车已清空');
}

function checkout() {
    if (cart.length === 0) { showToast('⚠️ 购物车是空的'); return; }
    if (!user) {
        showToast('请先登录后再结算');
        closeDrawer();
        openAuth('login');
        return;
    }

    var total = 0;
    for (var i = 0; i < cart.length; i++) {
        var p = findProduct(cart[i].id);
        if (p) { total += p.price * cart[i].qty; }
    }

    cart = [];
    saveCart(); renderCart(); updateBadges(); renderProducts();
    closeDrawer();
    showToast('🎉 下单成功！合计 ¥' + total + '，' + user.name + ' 感谢您的购买');
}

function renderCart() {
    if (cart.length === 0) {
        cartBody.innerHTML =
            '<div class="drawer-empty">' +
                '<p class="drawer-empty-icon">🛒</p>' +
                '<p class="drawer-empty-text">购物车还是空的</p>' +
                '<p class="drawer-empty-sub">快去挑选心仪的商品吧</p>' +
            '</div>';
        cartTotalPrice.textContent = '¥0';
        return;
    }

    var html = '', total = 0;
    for (var i = 0; i < cart.length; i++) {
        var item = cart[i], p = findProduct(item.id);
        if (!p) { continue; }
        total += p.price * item.qty;

        html += '<div class="cart-item">' +
            '<img class="cart-item-img" src="' + p.img + '" alt="' + esc(p.name) + '">' +
            '<div class="cart-item-info">' +
                '<p class="cart-item-name">' + esc(p.name) + '</p>' +
                '<p class="cart-item-meta">' + esc(item.size) + ' · ' + esc(item.color) + '</p>' +
                '<p class="cart-item-price">¥' + p.price + '</p>' +
            '</div>' +
            '<div class="cart-item-qty">' +
                '<button type="button" class="qty-btn" data-act="minus" data-idx="' + i + '" aria-label="减少数量">−</button>' +
                '<span class="qty-num">' + item.qty + '</span>' +
                '<button type="button" class="qty-btn" data-act="plus" data-idx="' + i + '" aria-label="增加数量">+</button>' +
            '</div>' +
            '<button type="button" class="cart-item-del" data-act="del" data-idx="' + i + '" aria-label="删除该商品">×</button>' +
        '</div>';
    }

    cartBody.innerHTML = html;
    cartTotalPrice.textContent = '¥' + total;
}

function openDrawer(drawer) {
    lastFocused = document.activeElement;
    drawerMask.hidden = false;
    drawer.hidden = false;
    drawer.classList.add('drawer--open');
    var closeBtn = drawer.querySelector('.modal-close');
    if (closeBtn) { closeBtn.focus(); }
}

function closeDrawer() {
    drawerMask.hidden = true;
    cartDrawer.hidden = true;
    $('wishDrawer').hidden = true;
    cartDrawer.classList.remove('drawer--open');
    $('wishDrawer').classList.remove('drawer--open');
    if (lastFocused && typeof lastFocused.focus === 'function') { lastFocused.focus(); }
}

$('cartBtn').addEventListener('click', function () { openDrawer(cartDrawer); });
$('floatCart').addEventListener('click', function () { openDrawer(cartDrawer); });
$('cartClose').addEventListener('click', closeDrawer);
drawerMask.addEventListener('click', closeDrawer);
$('cartClear').addEventListener('click', clearCart);
$('cartCheckout').addEventListener('click', checkout);

cartBody.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-act]');
    if (!btn) { return; }
    var idx = Number(btn.getAttribute('data-idx'));
    var act = btn.getAttribute('data-act');
    if (act === 'plus') { changeQty(idx, 1); }
    else if (act === 'minus') { changeQty(idx, -1); }
    else if (act === 'del') { removeItem(idx); }
});


/* ============ 7. 收藏 ============ */

var wishlist = load(KEYS.wish, []);
var wishlistBadge = $('wishlistBadge');
var wishDrawer = $('wishDrawer');
var wishBody = $('wishBody');

function toggleWish(id) {
    var idx = wishlist.indexOf(id);
    var p = findProduct(id);

    if (idx > -1) {
        wishlist.splice(idx, 1);
        showToast('🤍 已取消收藏' + (p ? '：' + p.name : ''));
    } else {
        wishlist.push(id);
        showToast('❤️ 已加入收藏' + (p ? '：' + p.name : ''));
    }

    save(KEYS.wish, wishlist);
    updateBadges(); renderProducts(); renderWish();
}

function renderWish() {
    if (wishlist.length === 0) {
        wishBody.innerHTML =
            '<div class="drawer-empty">' +
                '<p class="drawer-empty-icon">🤍</p>' +
                '<p class="drawer-empty-text">还没有收藏商品</p>' +
                '<p class="drawer-empty-sub">点击商品右侧的爱心即可收藏</p>' +
            '</div>';
        return;
    }

    var html = '';
    for (var i = 0; i < wishlist.length; i++) {
        var p = findProduct(wishlist[i]);
        if (!p) { continue; }

        html += '<div class="cart-item">' +
            '<img class="cart-item-img" src="' + p.img + '" alt="' + esc(p.name) + '">' +
            '<div class="cart-item-info">' +
                '<p class="cart-item-name">' + esc(p.name) + '</p>' +
                '<p class="cart-item-meta">' + esc(p.sizes.join(' / ')) + '</p>' +
                '<p class="cart-item-price">¥' + p.price + '</p>' +
            '</div>' +
            '<button type="button" class="btn-cart btn-cart--small" data-act="wish-add" data-id="' + p.id + '">加购</button>' +
            '<button type="button" class="cart-item-del" data-act="wish-del" data-id="' + p.id + '" aria-label="取消收藏">×</button>' +
        '</div>';
    }

    wishBody.innerHTML = html;
}

$('wishlistBtn').addEventListener('click', function () { openDrawer(wishDrawer); });
$('wishClose').addEventListener('click', closeDrawer);

wishBody.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-act]');
    if (!btn) { return; }
    var id = Number(btn.getAttribute('data-id'));
    var act = btn.getAttribute('data-act');
    if (act === 'wish-del') { toggleWish(id); }
    else if (act === 'wish-add') {
        var p = findProduct(id);
        if (p) { addToCart(id, p.sizes[0], p.colors[0]); }
    }
});


/* ============ 8. 商品详情弹窗 ============ */

var detailMask = $('detailMask');
var detailBody = $('detailBody');
var detailClose = $('detailClose');

function openDetail(id) {
    var p = findProduct(id);
    if (!p) { return; }

    var stock = getStock(id);
    var wished = wishlist.indexOf(id) > -1;

    var sizeOptions = '', colorOptions = '';
    for (var i = 0; i < p.sizes.length; i++) {
        sizeOptions += '<option value="' + esc(p.sizes[i]) + '">' + esc(p.sizes[i]) + '</option>';
    }
    for (var j = 0; j < p.colors.length; j++) {
        colorOptions += '<option value="' + esc(p.colors[j]) + '">' + esc(p.colors[j]) + '</option>';
    }

    detailBody.innerHTML =
        '<div class="detail-layout">' +
            '<img class="detail-img" src="' + p.img + '" alt="' + esc(p.name) + '">' +
            '<div class="detail-info">' +
                '<span class="cat-badge">' + esc(p.cat) + '</span>' +
                '<h3 class="detail-title" id="detailTitle">' + esc(p.name) + '</h3>' +
                '<p class="detail-price">¥' + p.price + '</p>' +
                '<p class="detail-desc">' + esc(p.desc) + '</p>' +
                '<div class="detail-row"><span class="detail-label">库存</span><span class="detail-stock">' + stock + ' 件</span></div>' +
                '<div class="detail-row"><span class="detail-label">销量</span><span>已售 ' + p.sales + ' 件</span></div>' +
                '<div class="detail-row"><label class="detail-label" for="detailSize">尺码</label>' +
                    '<select id="detailSize" class="toolbar-select">' + sizeOptions + '</select></div>' +
                '<div class="detail-row"><label class="detail-label" for="detailColor">颜色</label>' +
                    '<select id="detailColor" class="toolbar-select">' + colorOptions + '</select></div>' +
                '<div class="detail-actions">' +
                    '<button type="button" class="btn-submit" id="detailAdd"' + (stock <= 0 ? ' disabled' : '') + '>' +
                        (stock > 0 ? '加入购物车' : '已售罄') + '</button>' +
                    '<button type="button" class="btn-outline" id="detailWish">' + (wished ? '❤️ 已收藏' : '🤍 收藏') + '</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    detailMask.hidden = false;
    detailClose.focus();

    $('detailAdd').addEventListener('click', function () {
        addToCart(id, $('detailSize').value, $('detailColor').value);
        closeDetail();
    });
    $('detailWish').addEventListener('click', function () {
        toggleWish(id);
        closeDetail();
    });
}

function closeDetail() {
    if (detailMask.hidden) { return; }
    detailMask.hidden = true;
    if (lastFocused && typeof lastFocused.focus === 'function') { lastFocused.focus(); }
}

detailClose.addEventListener('click', closeDetail);
detailMask.addEventListener('click', function (e) { if (e.target === detailMask) { closeDetail(); } });


/* ============ 9. 商品列表事件委托 ============ */

function handleProductClick(event) {
    var btn = event.target.closest('[data-act]');
    if (!btn) { return; }

    var id = Number(btn.getAttribute('data-id'));
    var act = btn.getAttribute('data-act');

    if (act === 'add') {
        var p = findProduct(id);
        if (p) { addToCart(id, p.sizes[0], p.colors[0]); }
    } else if (act === 'wish') {
        toggleWish(id);
    } else if (act === 'detail') {
        lastFocused = document.activeElement;
        openDetail(id);
    }
}

productTbody.addEventListener('click', handleProductClick);
gridView.addEventListener('click', handleProductClick);


/* ============ 10. 徽标更新 ============ */

function updateBadges() {
    var n = cartCount();
    cartBadge.textContent = n;
    floatCartBadge.textContent = n;
    cartBadge.classList.toggle('badge--hide', n === 0);
    floatCartBadge.classList.toggle('badge--hide', n === 0);

    wishlistBadge.textContent = wishlist.length;
    wishlistBadge.classList.toggle('badge--hide', wishlist.length === 0);
}


/* ============ 11. 登录 / 注册 ============ */

var user = load(KEYS.user, null);
var users = load(KEYS.users, []);
var authMask = $('authMask');
var authClose = $('authClose');
var loginForm = $('loginForm');
var registerForm = $('registerForm');
var authTabs = document.querySelectorAll('.auth-tab');
var userLabel = $('userLabel');

function updateUserUI() {
    if (user) {
        userLabel.textContent = user.name;
        $('userBtn').classList.add('user-chip--in');
    } else {
        userLabel.textContent = '登录 / 注册';
        $('userBtn').classList.remove('user-chip--in');
    }
}

function switchAuthTab(tab) {
    for (var i = 0; i < authTabs.length; i++) {
        var isActive = authTabs[i].getAttribute('data-tab') === tab;
        authTabs[i].classList.toggle('active', isActive);
        authTabs[i].setAttribute('aria-selected', isActive ? 'true' : 'false');
    }
    loginForm.hidden = tab !== 'login';
    registerForm.hidden = tab !== 'register';
}

function openAuth(tab) {
    lastFocused = document.activeElement;
    switchAuthTab(tab || 'login');
    authMask.hidden = false;
    var first = (tab === 'register' ? $('regName') : $('loginName'));
    if (first) { first.focus(); }
}

function closeAuth() {
    if (authMask.hidden) { return; }
    authMask.hidden = true;
    clearAuthErrors();
    if (lastFocused && typeof lastFocused.focus === 'function') { lastFocused.focus(); }
}

function clearAuthErrors() {
    var msgs = authMask.querySelectorAll('.error-msg');
    for (var i = 0; i < msgs.length; i++) { msgs[i].textContent = ''; }
    var inputs = authMask.querySelectorAll('.form-input');
    for (var j = 0; j < inputs.length; j++) { inputs[j].classList.remove('error'); }
}

for (var t = 0; t < authTabs.length; t++) {
    authTabs[t].addEventListener('click', function () {
        switchAuthTab(this.getAttribute('data-tab'));
        clearAuthErrors();
    });
}

$('userBtn').addEventListener('click', function () {
    if (user) {
        if (confirm('当前登录：' + user.name + '\n\n确定要退出登录吗？')) {
            user = null;
            save(KEYS.user, null);
            updateUserUI();
            showToast('👋 已退出登录');
        }
    } else {
        openAuth('login');
    }
});

authClose.addEventListener('click', closeAuth);
authMask.addEventListener('click', function (e) { if (e.target === authMask) { closeAuth(); } });
$('goRegister').addEventListener('click', function () { switchAuthTab('register'); clearAuthErrors(); });
$('goLogin').addEventListener('click', function () { switchAuthTab('login'); clearAuthErrors(); });
$('bannerLoginBtn').addEventListener('click', function () { openAuth('register'); });

/* ---------- 表单校验工具 ---------- */

function showErr(input, msg) {
    var el = document.getElementById(input.getAttribute('aria-describedby'));
    if (el) { el.textContent = msg; }
    input.classList.add('error');
}

function clearErr(input) {
    var el = document.getElementById(input.getAttribute('aria-describedby'));
    if (el) { el.textContent = ''; }
    input.classList.remove('error');
}

/* ---------- 登录提交 ---------- */
loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var nameEl = $('loginName'), pwdEl = $('loginPwd');
    var nameVal = nameEl.value.trim(), pwdVal = pwdEl.value;
    var ok = true;

    if (nameVal === '') { showErr(nameEl, '请输入用户名或手机号'); ok = false; } else { clearErr(nameEl); }
    if (pwdVal === '') { showErr(pwdEl, '请输入密码'); ok = false; } else { clearErr(pwdEl); }
    if (!ok) { return; }

    var found = null;
    for (var i = 0; i < users.length; i++) {
        if ((users[i].name === nameVal || users[i].phone === nameVal) && users[i].pwd === pwdVal) {
            found = users[i]; break;
        }
    }

    if (!found) {
        showErr(pwdEl, '账号或密码不正确');
        return;
    }

    user = { name: found.name, phone: found.phone, email: found.email };
    save(KEYS.user, user);
    updateUserUI();
    closeAuth();
    loginForm.reset();
    showToast('🎉 欢迎回来，' + user.name);
});

/* ---------- 注册提交 ---------- */
registerForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var nameEl = $('regName'), phoneEl = $('regPhone'), emailEl = $('regEmail');
    var pwdEl = $('regPwd'), pwd2El = $('regPwd2'), agreeEl = $('regAgree');

    var ok = true;

    if (nameEl.value.trim() === '') { showErr(nameEl, '请输入姓名'); ok = false; }
    else if (nameEl.value.trim().length < 2) { showErr(nameEl, '姓名至少 2 个字符'); ok = false; }
    else { clearErr(nameEl); }

    if (phoneEl.value.trim() === '') { showErr(phoneEl, '请输入手机号'); ok = false; }
    else if (!/^1\d{10}$/.test(phoneEl.value.trim())) { showErr(phoneEl, '请输入正确的 11 位手机号'); ok = false; }
    else { clearErr(phoneEl); }

    if (emailEl.value.trim() === '') { showErr(emailEl, '请输入邮箱'); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) { showErr(emailEl, '请输入正确的邮箱地址'); ok = false; }
    else { clearErr(emailEl); }

    if (pwdEl.value === '') { showErr(pwdEl, '请输入密码'); ok = false; }
    else if (pwdEl.value.length < 6) { showErr(pwdEl, '密码至少 6 位'); ok = false; }
    else { clearErr(pwdEl); }

    if (pwd2El.value === '') { showErr(pwd2El, '请再次输入密码'); ok = false; }
    else if (pwd2El.value !== pwdEl.value) { showErr(pwd2El, '两次输入的密码不一致'); ok = false; }
    else { clearErr(pwd2El); }

    var agreeErr = $('regAgreeError');
    if (!agreeEl.checked) { agreeErr.textContent = '请阅读并同意会员服务条款'; ok = false; }
    else { agreeErr.textContent = ''; }

    if (!ok) { return; }

    // 手机号查重
    for (var i = 0; i < users.length; i++) {
        if (users[i].phone === phoneEl.value.trim()) {
            showErr(phoneEl, '该手机号已注册');
            return;
        }
    }

    var newUser = {
        name: nameEl.value.trim(),
        phone: phoneEl.value.trim(),
        email: emailEl.value.trim(),
        pwd: pwdEl.value
    };

    users.push(newUser);
    save(KEYS.users, users);

    user = { name: newUser.name, phone: newUser.phone, email: newUser.email };
    save(KEYS.user, user);
    updateUserUI();
    closeAuth();
    registerForm.reset();
    showToast('🎉 注册成功，欢迎加入风尚，' + user.name);
});


/* ============ 12. 限时秒杀 ============ */

var flashGrid = $('flashGrid');

function renderFlash() {
    var html = '';
    for (var i = 0; i < flashItems.length; i++) {
        var p = findProduct(flashItems[i].id);
        if (!p) { continue; }

        var nowPrice = Math.round(p.price * flashItems[i].discount);
        var stock = getStock(p.id);

        html += '<article class="flash-card">' +
            '<div class="flash-img-wrap">' +
                '<img class="flash-img" src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
                '<span class="flash-discount">' + (flashItems[i].discount * 10).toFixed(1) + ' 折</span>' +
            '</div>' +
            '<div class="flash-body">' +
                '<h3 class="flash-title">' + esc(p.name) + '</h3>' +
                '<div class="flash-price">' +
                    '<span class="flash-now">¥' + nowPrice + '</span>' +
                    '<span class="flash-old">¥' + p.price + '</span>' +
                '</div>' +
                '<div class="flash-bar"><span class="flash-bar-fill" style="width:' +
                    Math.min(100, Math.round((1 - stock / p.stock) * 100)) + '%"></span></div>' +
                '<p class="flash-sold">已抢 ' + (p.stock - stock) + ' 件 · 剩余 ' + stock + ' 件</p>' +
                '<button type="button" class="btn-cart flash-btn" data-act="flash-add" data-id="' + p.id + '" data-price="' + nowPrice + '"' +
                    (stock <= 0 ? ' disabled' : '') + '>' + (stock > 0 ? '立即抢购' : '已抢光') + '</button>' +
            '</div>' +
        '</article>';
    }
    flashGrid.innerHTML = html;
}

flashGrid.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-act="flash-add"]');
    if (!btn) { return; }
    var p = findProduct(Number(btn.getAttribute('data-id')));
    if (p) { addToCart(p.id, p.sizes[0], p.colors[0]); }
});

/* 倒计时：到当天 23:59:59 */
function tickCountdown() {
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    var diff = Math.max(0, Math.floor((end - now) / 1000));

    var h = Math.floor(diff / 3600);
    var m = Math.floor((diff % 3600) / 60);
    var s = diff % 60;

    $('cdHour').textContent = (h < 10 ? '0' : '') + h;
    $('cdMin').textContent = (m < 10 ? '0' : '') + m;
    $('cdSec').textContent = (s < 10 ? '0' : '') + s;
}


/* ============ 13. FAQ 折叠 ============ */

var faqList = $('faqList');

faqList.addEventListener('click', function (event) {
    var q = event.target.closest('.faq-q');
    if (!q) { return; }

    var expanded = q.getAttribute('aria-expanded') === 'true';
    q.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    var ans = q.nextElementSibling;
    if (ans) { ans.hidden = expanded; }
});


/* ============ 14. 悬浮栏 ============ */

var infoMask = $('infoMask');
var infoBody = $('infoBody');
var infoClose = $('infoClose');

function openInfo(html) {
    lastFocused = document.activeElement;
    infoBody.innerHTML = html;
    infoMask.hidden = false;
    infoClose.focus();
}

function closeInfo() {
    if (infoMask.hidden) { return; }
    infoMask.hidden = true;
    if (lastFocused && typeof lastFocused.focus === 'function') { lastFocused.focus(); }
}

infoClose.addEventListener('click', closeInfo);
infoMask.addEventListener('click', function (e) { if (e.target === infoMask) { closeInfo(); } });

$('floatDownload').addEventListener('click', function () {
    openInfo(
        '<h3 class="info-title">💻 下载桌面端</h3>' +
        '<p class="info-text">风尚服装桌面客户端支持 Windows 与 macOS，提供更流畅的浏览与下单体验。</p>' +
        '<ul class="info-list">' +
            '<li>🪟 Windows 版：v2.4.0 · 48 MB</li>' +
            '<li>🍎 macOS 版：v2.4.0 · 52 MB</li>' +
        '</ul>' +
        '<p class="info-tip">演示环境暂不提供真实下载，正式版将跳转至下载页。</p>'
    );
});

$('floatService').addEventListener('click', function () {
    openInfo(
        '<h3 class="info-title">💬 官方客服</h3>' +
        '<p class="info-text">在线客服工作时间：每天 9:00 – 22:00</p>' +
        '<ul class="info-list">' +
            '<li>📞 客服热线：400-888-6666</li>' +
            '<li>💬 在线客服：点击右下角对话图标</li>' +
            '<li>📧 邮箱：service@fashion-mall.com</li>' +
            '<li>📍 门店地址：上海市静安区南京西路 1688 号</li>' +
        '</ul>' +
        '<p class="info-tip">常见问题可先在页面「帮助中心」查看。</p>'
    );
});

$('floatFeedback').addEventListener('click', function () {
    openInfo(
        '<h3 class="info-title">✍️ 意见反馈</h3>' +
        '<form id="feedbackForm" class="feedback-form" novalidate>' +
            '<div class="form-group">' +
                '<label class="form-label" for="fbType">反馈类型</label>' +
                '<select id="fbType" class="toolbar-select">' +
                    '<option value="功能建议">功能建议</option>' +
                    '<option value="商品问题">商品问题</option>' +
                    '<option value="订单问题">订单问题</option>' +
                    '<option value="其他">其他</option>' +
                '</select>' +
            '</div>' +
            '<div class="form-group">' +
                '<label class="form-label" for="fbContent">反馈内容</label>' +
                '<textarea id="fbContent" class="form-textarea" rows="4" placeholder="请详细描述您的问题或建议…"></textarea>' +
                '<span class="error-msg" id="fbError" role="alert"></span>' +
            '</div>' +
            '<button type="submit" class="btn-submit">提交反馈</button>' +
        '</form>'
    );

    $('feedbackForm').addEventListener('submit', function (event) {
        event.preventDefault();
        var content = $('fbContent').value.trim();
        var errEl = $('fbError');
        if (content === '') { errEl.textContent = '请填写反馈内容'; return; }
        if (content.length < 5) { errEl.textContent = '反馈内容至少 5 个字符'; return; }
        errEl.textContent = '';
        closeInfo();
        showToast('✅ 感谢您的反馈，我们会尽快处理');
    });
});

/* 回到顶部 */
var backTop = $('backTop');

window.addEventListener('scroll', function () {
    backTop.hidden = window.scrollY < 300;
});

backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ============ 15. 主题切换 ============ */

var themeToggle = $('themeToggle');
var themeIcon = $('themeIcon');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function initTheme() {
    var saved = load(KEYS.theme, null);
    if (!saved) {
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        saved = prefersDark ? 'dark' : 'light';
    }
    applyTheme(saved);
}

themeToggle.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    save(KEYS.theme, next);
});


/* ============ 16. 全局键盘 ============ */

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeDetail(); closeDrawer(); closeAuth(); closeInfo(); closeMenu();
    }
});


/* ============ 17. 启动 ============ */

initTheme();
updateUserUI();
renderProducts();
renderFlash();
renderCart();
renderWish();
updateBadges();
tickCountdown();
setInterval(tickCountdown, 1000);
