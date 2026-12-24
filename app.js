const FLAVORS = [
  {
    id: 'matcha',
    name: 'Matcha',
    jp: '抹茶',
    img: './images/matcha.jpg',
    desc: 'Mousse de té verde matcha. Poco dulce, final vegetal.'
  },
  {
    id: 'sakura',
    name: 'Sakura',
    jp: '桜',
    img: './images/sakura.jpg',
    desc: 'Flor de cerezo japonesa. Suave y aromático.'
  },
  {
    id: 'choco',
    name: 'Triple Chocolate',
    jp: 'カカオ',
    img: './images/triple-chocolate.jpg',
    desc: 'Masa de cacao, mousse de chocolate con leche y centro de ganache negra.'
  },
  {
    id: 'frambuesa',
    name: 'Frambuesa',
    jp: '木苺',
    img: './images/frambuesa.jpg',
    desc: 'Mousse de frambuesa. Afrutado y ligero.'
  },
  {
    id: 'yuzu',
    name: 'Yuzu',
    jp: '柚子',
    img: './images/yuzu.jpg',
    desc: 'Mousse de cítrico japonés yuzu. Fresco y ligero.'
  },
  {
    id: 'anko',
    name: 'Anko',
    jp: '餡子',
    img: './images/anko.jpg',
    desc: 'Pasta dulce de judía roja japonesa. Receta tradicional.'
  }
];

let boxSize = 6;
let mode = 'assorted';
let customQty = { matcha: 2, sakura: 2, choco: 2, frambuesa: 0, yuzu: 0, anko: 0 };
let bag = [];

function formatEuro(n) {
  return n.toFixed(2).replace('.', ',') + ' €';
}

function renderFlavorGrid() {
  const grid = document.getElementById('flavor-grid');
  grid.innerHTML = FLAVORS.map((f, i) => `
    <article class="flavor-item">
      <button type="button" class="flavor-photo-btn" onclick="openLightbox(${i})" aria-label="Ver ${f.name} en grande">
        <img src="${f.img}" alt="Mochi artesanal de ${f.name}" width="1000" height="750" loading="lazy" />
      </button>
      <div>
        <div class="flavor-title-row">
          <h3>${f.name}</h3>
          <span class="flavor-jp">${f.jp}</span>
        </div>
        <p class="flavor-desc">${f.desc}</p>
      </div>
    </article>
  `).join('');
}

function switchPhoto(which) {
  const img = document.getElementById('pdp-img');
  const tabBox = document.getElementById('tab-box');
  const tabWrap = document.getElementById('tab-wrap');
  img.style.opacity = '0.3';
  setTimeout(() => {
    if (which === 'box') {
      img.src = './images/caja-abierta.jpg';
      img.alt = 'Caja abierta de 6 mochis GENSEN con envoltorio de papel washi';
      tabBox.classList.add('is-active');
      tabWrap.classList.remove('is-active');
    } else {
      img.src = './images/hero-matcha.jpg';
      img.alt = 'Caja GENSEN envuelta en papel washi con sello y mochi de matcha';
      tabWrap.classList.add('is-active');
      tabBox.classList.remove('is-active');
    }
    img.style.opacity = '1';
  }, 120);
}

function totalCustom() {
  return Object.values(customQty).reduce((a, b) => a + b, 0);
}

function setSize(size) {
  boxSize = size;
  while (totalCustom() > boxSize) {
    const k = Object.keys(customQty).reverse().find(id => customQty[id] > 0);
    if (!k) break;
    customQty[k]--;
  }
  const price = boxSize === 6 ? 22 : 40;
  document.getElementById('pdp-price').textContent = `${price} €`;
  document.getElementById('panel-assorted').textContent = boxSize === 6
    ? '1 Matcha, 1 Sakura, 1 Triple Chocolate, 1 Frambuesa, 1 Yuzu y 1 Anko.'
    : '2 Matcha, 2 Sakura, 2 Triple Chocolate, 2 Frambuesa, 2 Yuzu y 2 Anko.';

  document.getElementById('size-6').classList.toggle('is-selected', boxSize === 6);
  document.getElementById('size-12').classList.toggle('is-selected', boxSize === 12);

  renderCustomRows();
  updateCTA();
}

function setMode(newMode) {
  mode = newMode;
  document.getElementById('panel-assorted').classList.toggle('is-hidden', mode !== 'assorted');
  document.getElementById('panel-custom').classList.toggle('is-hidden', mode !== 'custom');
  document.getElementById('mode-assorted').classList.toggle('is-active', mode === 'assorted');
  document.getElementById('mode-custom').classList.toggle('is-active', mode === 'custom');
  renderCustomRows();
  updateCTA();
}

function stepFlavor(id, delta) {
  const total = totalCustom();
  if (delta > 0 && total >= boxSize) return;
  if (delta < 0 && customQty[id] <= 0) return;
  customQty[id] += delta;
  renderCustomRows();
  updateCTA();
}

function renderCustomRows() {
  const total = totalCustom();
  document.getElementById('custom-count').textContent = `${total} / ${boxSize}`;
  document.getElementById('custom-rows').innerHTML = FLAVORS.map(f => `
    <div class="custom-row">
      <span>${f.name}</span>
      <div class="stepper">
        <button type="button" class="step-btn" onclick="stepFlavor('${f.id}', -1)" ${customQty[f.id] === 0 ? 'disabled' : ''}>−</button>
        <span class="step-val">${customQty[f.id]}</span>
        <button type="button" class="step-btn" onclick="stepFlavor('${f.id}', 1)" ${total >= boxSize ? 'disabled' : ''}>+</button>
      </div>
    </div>
  `).join('');
}

function updateCTA() {
  const btn = document.getElementById('btn-add');
  const price = boxSize === 6 ? 22 : 40;
  if (mode === 'assorted' || totalCustom() === boxSize) {
    btn.disabled = false;
    btn.textContent = `Añadir al pedido · ${price} €`;
  } else {
    const rem = boxSize - totalCustom();
    btn.disabled = true;
    btn.textContent = `Faltan ${rem} ${rem === 1 ? 'pieza' : 'piezas'}`;
  }
}

function addToBag() {
  if (mode === 'custom' && totalCustom() !== boxSize) return;
  const price = boxSize === 6 ? 22 : 40;
  const desc = mode === 'assorted'
    ? (boxSize === 6 ? 'Surtido completo (6 sabores)' : 'Surtido completo (2 de cada sabor)')
    : FLAVORS.filter(f => customQty[f.id] > 0).map(f => `${customQty[f.id]}× ${f.name}`).join(', ');
  const note = document.getElementById('gift-note').value.trim();

  bag.push({ id: Date.now(), size: boxSize, price, desc, note });
  document.getElementById('gift-note').value = '';
  renderBag();
  openBag(true);
}

function removeFromBag(id) {
  bag = bag.filter(item => item.id !== id);
  renderBag();
}

function renderBag() {
  document.getElementById('bag-count').textContent = bag.length;
  document.getElementById('bag-confirm').classList.add('is-hidden');

  const wrap = document.getElementById('bag-items');
  if (!bag.length) {
    wrap.innerHTML = '<div class="bag-empty">No hay cajas en el pedido.</div>';
  } else {
    wrap.innerHTML = bag.map(item => `
      <div class="bag-item">
        <div class="bag-item-top">
          <span class="bag-item-title">Caja de ${item.size} mochis</span>
          <span>${formatEuro(item.price)}</span>
        </div>
        <div class="bag-item-desc">${item.desc}</div>
        ${item.note ? `<div class="bag-item-note">Tarjeta: «${item.note}»</div>` : ''}
        <button type="button" class="bag-remove" onclick="removeFromBag(${item.id})">Eliminar</button>
      </div>
    `).join('');
  }

  const sub = bag.reduce((acc, item) => acc + item.price, 0);
  const radio = document.querySelector('input[name="delivery"]:checked');
  const ship = bag.length && radio ? parseFloat(radio.value) : 0;

  document.getElementById('bag-sub').textContent = formatEuro(sub);
  document.getElementById('bag-ship').textContent = formatEuro(ship);
  document.getElementById('bag-total').textContent = formatEuro(sub + ship);
}

function openBag(open) {
  document.getElementById('bag-overlay').classList.toggle('is-hidden', !open);
  document.getElementById('bag-drawer').classList.toggle('is-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

function confirmOrder() {
  if (!bag.length) return;
  const note = document.getElementById('bag-confirm');
  note.textContent = `Reserva de prueba registrada: ${bag.length} caja(s) para el próximo lote semanal.`;
  note.classList.remove('is-hidden');
}

function openLightbox(index) {
  const f = FLAVORS[index];
  document.getElementById('lb-name').textContent = f.name;
  document.getElementById('lb-jp').textContent = f.jp;
  document.getElementById('lb-img').src = f.img;
  document.getElementById('lb-img').alt = `Mochi artesanal de ${f.name}`;
  document.getElementById('lb-desc').textContent = f.desc;
  document.getElementById('lightbox').classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
  if (e && e.target !== document.getElementById('lightbox')) return;
  document.getElementById('lightbox').classList.add('is-hidden');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    openBag(false);
    closeLightbox();
  }
});

renderFlavorGrid();
setSize(6);
setMode('assorted');
renderBag();
