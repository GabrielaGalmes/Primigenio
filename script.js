
// --- Estado global del carrito ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// --- Arreglo local de productos ---
const products = [
  {
    id: 1,
    title: "Zapatillas",
    description: "Zapatillas cómodas y modernas, perfectas para el uso diario.",
    image: "./imagenes/zapatillas.png",
    price: 36000
  },
  {
    id: 2,
    title: "Borcegos",
    description: "Borcegos resistentes y elegantes, ideales para cualquier ocasión.",
    image: "./imagenes/borcegos.png",
    price: 38000
  },
  {
    id: 3,
    title: "Botas y Botinetas",
    description: "Botas y botinetas de diseño, perfectas para un look sofisticado.",
    image: "./imagenes/botas-y-botinetas.png",
    price: 38000
  },
  {
    id: 4,
    title: "Sandalias",
    description: "Sandalias frescas y estilosas, ideales para el verano.",
    image: "./imagenes/sandalias.png",
    price: 35000
  }
];

// --- Renderizado de productos ---
function renderProducts(products) {
  const grid = document.querySelector('.product-grid');
  grid.innerHTML = "";
  products.forEach(product => {
    const card = document.createElement('div');
    card.className = "product-card";
    card.innerHTML = `
      <div id="${product.title.toLowerCase().replace(/\s+/g, '-')}-anchor" class="anchor"></div>
      <img src="${product.image}" alt="${product.title} BBB ARG">
      <h3>${product.title}</h3>
      <p>${product.description.substring(0, 80)}...</p>
      <p class="price">$${product.price}</p>
      <button class="btn-talles" data-grupo="${product.title.toLowerCase().replace(/\s+/g, '-')}">Tabla de Talles</button>
      <button class="add-to-cart" data-id="${product.id}">Añadir al carrito</button>
    `;
    grid.appendChild(card);
  });
}

// --- Carrito: lógica y renderizado ---
function updateCartCount() {
  const count = cart.reduce((acc, item) => acc + item.quantity, 0);
  document.getElementById('cart-count').textContent = count;
}

function renderCart() {
  const tbody = document.getElementById('cart-body');
  tbody.innerHTML = "";
  let total = 0;
  cart.forEach(item => {
    const subtotal = (item.price * item.quantity).toFixed(2);
    total += parseFloat(subtotal);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.title}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>
        <div class="quantity-controls">
          <button class="quantity-btn decrease" data-id="${item.id}">-</button>
          <input type="number" min="1" class="quantity-input" value="${item.quantity}" data-id="${item.id}">
          <button class="quantity-btn increase" data-id="${item.id}">+</button>
        </div>
      </td>
      <td>$${subtotal}</td>
      <td><button class="remove-btn" data-id="${item.id}">Eliminar</button></td>
    `;
    tbody.appendChild(tr);
  });
  document.getElementById('cart-total').textContent = `Total: $${total.toFixed(2)}`;
  updateCartCount();
  localStorage.setItem('cart', JSON.stringify(cart));
}

// --- Manejo de eventos de clic ---
document.addEventListener('click', function(e) {
  // Añadir al carrito
  if (e.target.classList.contains('add-to-cart')) {
    const id = parseInt(e.target.getAttribute('data-id'));
    addToCart(id);
  }
  // Eliminar del carrito
  if (e.target.classList.contains('remove-btn')) {
    const id = parseInt(e.target.getAttribute('data-id'));
    cart = cart.filter(item => item.id !== id);
    renderCart();
  }
  // Cambiar cantidad
  if (e.target.classList.contains('quantity-btn')) {
    const id = parseInt(e.target.getAttribute('data-id'));
    const item = cart.find(i => i.id === id);
    if (!item) return;
    if (e.target.classList.contains('increase')) {
      item.quantity++;
    }
    if (e.target.classList.contains('decrease') && item.quantity > 1) {
      item.quantity--;
    }
    renderCart();
  }
});

// --- Cambiar cantidad manualmente ---
document.addEventListener('input', function(e) {
  if (e.target.classList.contains('quantity-input')) {
    const id = parseInt(e.target.getAttribute('data-id'));
    const item = cart.find(i => i.id === id);
    if (!item) return;
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 1) val = 1;
    item.quantity = val;
    renderCart();
  }
});

// --- Añadir producto al carrito ---
function addToCart(id) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity++;
    renderCart();
    return;
  }
  const product = products.find(p => p.id === id);
  if (!product) {
    alert("Producto no encontrado.");
    return;
  }
  cart.push({
    id: product.id,
    title: product.title,
    price: product.price,
    quantity: 1
  });
  renderCart();
}

// --- Checkout simulado (WhatsApp) ---
document.getElementById('checkout-btn').addEventListener('click', function(e) {
  e.preventDefault();
  if (cart.length === 0) {
    alert("El carrito está vacío.");
    return;
  }
  let mensaje = "Hola BBB, quiero proceder con mi compra. Mi pedido es:\n";
  cart.forEach(item => {
    mensaje += `- ${item.quantity} x ${item.title} ($${item.price.toFixed(2)} c/u)\n`;
  });
  mensaje += `Total: $${cart.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)}`;
  const url = `https://wa.me/+5491123456789?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank');
});

// --- Validación de formularios (contacto y reseñas) ---
document.getElementById('contactForm').addEventListener('submit', function(e) {
  if (!validateContactForm()) {
    e.preventDefault();
    alert("Por favor, completa todos los campos correctamente.");
  }
});

function validateContactForm() {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return name && emailRegex.test(email) && message;
}

// --- Validación y feedback para reseñas ---
document.getElementById('reviewForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const name = document.getElementById('review-name').value.trim();
  const location = document.getElementById('review-location').value.trim();
  const stars = document.getElementById('review-stars').value;
  const message = document.getElementById('review-message').value.trim();
  if (!name || !location || !stars || !message) {
    alert("Por favor, completa todos los campos de la reseña.");
    return;
  }
  // Simulación de envío exitoso
  this.reset();
  document.querySelector('.comment-confirmation').style.display = "block";
  setTimeout(() => {
    document.querySelector('.comment-confirmation').style.display = "none";
  }, 3000);
});

// --- Modales: login, registro, recuperar contraseña ---
function showModal(id) {
  document.querySelectorAll('.login-modal').forEach(m => m.style.display = 'none');
  document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// Abrir login desde ícono usuario
document.getElementById('user-btn').addEventListener('click', function(e) {
  e.preventDefault();
  showModal('login-modal');
});

// Cerrar modales
document.getElementById('login-close').onclick = function() {
  closeModal('login-modal');
};
document.getElementById('register-close').onclick = function() {
  closeModal('register-modal');
};
document.getElementById('recover-close').onclick = function() {
  closeModal('recover-modal');
};

// Cerrar modales al hacer clic fuera
window.addEventListener('click', function(e) {
  document.querySelectorAll('.login-modal').forEach(modal => {
    if (e.target === modal) modal.style.display = 'none';
  });
});

// Cambiar entre modales
document.getElementById('show-register').onclick = function(e) {
  e.preventDefault();
  showModal('register-modal');
};
document.getElementById('show-login').onclick = function(e) {
  e.preventDefault();
  showModal('login-modal');
};
document.getElementById('show-login2').onclick = function(e) {
  e.preventDefault();
  showModal('login-modal');
};
document.getElementById('show-recover').onclick = function(e) {
  e.preventDefault();
  showModal('recover-modal');
};

// Validación de formularios de modales (simulada)
document.getElementById('login-form').onsubmit = function(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value.trim();
  if (!email || !pass) {
    document.getElementById('login-msg').textContent = "Completa todos los campos.";
    return;
  }
  document.getElementById('login-msg').textContent = "Inicio de sesión simulado exitoso.";
  setTimeout(() => closeModal('login-modal'), 1200);
};

document.getElementById('register-form').onsubmit = function(e) {
  e.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const pass = document.getElementById('register-password').value;
  const pass2 = document.getElementById('register-password2').value;
  if (!name || !email || !pass || !pass2) {
    document.getElementById('register-msg').textContent = "Completa todos los campos.";
    return;
  }
  if (pass !== pass2) {
    document.getElementById('register-msg').textContent = "Las contraseñas no coinciden.";
    return;
  }
  document.getElementById('register-msg').textContent = "Registro simulado exitoso.";
  setTimeout(() => showModal('login-modal'), 1200);
};

document.getElementById('recover-form').onsubmit = function(e) {
  e.preventDefault();
  const email = document.getElementById('recover-email').value.trim();
  if (!email) {
    document.getElementById('recover-msg').textContent = "Ingresa tu email.";
    return;
  }
  document.getElementById('recover-msg').textContent = "Enlace de recuperación enviado (simulado).";
  setTimeout(() => showModal('login-modal'), 1500);
};

// --- Menú hamburguesa, submenú, búsqueda y modal de talles ---
document.addEventListener('DOMContentLoaded', function () {
  // Menú hamburguesa y barra de búsqueda
  const menuBtn = document.getElementById('menu-btn');
  const topMenu = document.getElementById('top-menu');
  const searchBtn = document.getElementById('search-btn');
  const searchBar = document.getElementById('search-bar');
  const searchClose = document.getElementById('search-close');

  if (menuBtn && topMenu) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      topMenu.style.display = topMenu.style.display === 'flex' || topMenu.style.display === 'block' ? 'none' : 'flex';
      if (searchBar) searchBar.style.display = 'none';
    });

    document.addEventListener('click', function (e) {
      if (topMenu.style.display !== 'none' && !topMenu.contains(e.target) && e.target !== menuBtn) {
        topMenu.style.display = 'none';
      }
    });
  }

  if (searchBtn && searchBar && searchClose) {
    searchBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      searchBar.style.display = 'flex';
      topMenu.style.display = 'none';
      document.getElementById('search-input').focus();
    });

    searchClose.addEventListener('click', function () {
      searchBar.style.display = 'none';
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        searchBar.style.display = 'none';
        topMenu.style.display = 'none';
      }
    });

    // Búsqueda y desplazamiento a sección
    document.getElementById('search-input').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const query = this.value.trim().toLowerCase();
        const secciones = {
          'inicio': 'inicio',
          'productos': 'productos',
          'zapatillas': 'zapatillas-anchor',
          'borcegos': 'borcegos-anchor',
          'botas': 'botas-y-botinetas-anchor',
          'botas y botinetas': 'botas-y-botinetas-anchor',
          'sandalias': 'sandalias-anchor',
          'reseñas': 'reseñas',
          'pago': 'pago',
          'envío': 'envio',
          'envio': 'envio',
          'contacto': 'contacto',
          'sobre nosotros': 'sobre-nosotros',
          'sobre-nosotros': 'sobre-nosotros'
        };
        const destino = secciones[query] || Object.keys(secciones).find(key => key.includes(query))?.value;
        if (destino && document.getElementById(destino)) {
          searchBar.style.display = 'none';
          document.getElementById(destino).scrollIntoView({ behavior: 'smooth' });
        } else {
          alert('No se encontró la sección "' + query + '".');
        }
      }
    });
  }

  // Submenú de productos
  const productosLink = document.getElementById('productos-link');
  const submenu = document.getElementById('submenu-productos');
  if (productosLink && submenu) {
    productosLink.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      submenu.style.display = submenu.style.display === 'block' ? 'none' : 'block';
    });

    document.addEventListener('click', function(e) {
      if (submenu.style.display === 'block' && !submenu.contains(e.target) && e.target !== productosLink) {
        submenu.style.display = 'none';
      }
    });

    window.addEventListener('scroll', function() {
      submenu.style.display = 'none';
    });
  }

  // Modal de tabla de talles
  const modalTalles = document.getElementById('modal-talles');
  const closeTalles = document.getElementById('close-talles');
  const tablaTallesContent = document.getElementById('tabla-talles-content');

  if (modalTalles && closeTalles && tablaTallesContent) {
    document.querySelectorAll('.btn-talles').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const grupo = btn.getAttribute('data-grupo');
        tablaTallesContent.innerHTML = obtenerTablaTalles(grupo);
        modalTalles.style.display = 'flex';
      });
    });

    closeTalles.addEventListener('click', function() {
      modalTalles.style.display = 'none';
    });

    modalTalles.addEventListener('click', function(e) {
      if (e.target === modalTalles) {
        modalTalles.style.display = 'none';
      }
    });
  }
});

// --- Tablas de talles por grupo ---
function obtenerTablaTalles(grupo) {
  switch (grupo) {
    case 'zapatillas':
      return `
        <table class="table">
          <tr><th>AR</th><th>BR</th><th>CM</th></tr>        
          <tr><td>36</td><td>34</td><td>23</td></tr>
          <tr><td>37</td><td>35</td><td>23.7</td></tr>
          <tr><td>38</td><td>36</td><td>24.4</td></tr>
          <tr><td>39</td><td>37</td><td>25.1</td></tr>
          <tr><td>40</td><td>37</td><td>25.8</td></tr>
        </table>`;
    case 'borcegos':
      return `
        <table class="table">
          <tr><th>AR</th><th>BR</th><th>CM</th></tr>
          <tr><td>35</td><td>37</td><td>23</td></tr>
          <tr><td>36</td><td>34</td><td>23.5</td></tr>
          <tr><td>37</td><td>35</td><td>24.5</td></tr>
          <tr><td>38</td><td>36</td><td>25</td></tr>
          <tr><td>39</td><td>37</td><td>25.5</td></tr>
          <tr><td>40</td><td>38</td><td>26</td></tr>
          <tr><td>41</td><td>37</td><td>26.5</td></tr>
        </table>`;
    case 'botas-y-botinetas':
      return `
        <table class="table">
          <tr><th>AR</th><th>BR</th><th>CM</th></tr>
          <tr><td>35</td><td>37</td><td>23</td></tr>
          <tr><td>36</td><td>34</td><td>23.5</td></tr>
          <tr><td>37</td><td>35</td><td>24.5</td></tr>
          <tr><td>38</td><td>36</td><td>25</td></tr>
          <tr><td>39</td><td>37</td><td>25.5</td></tr>
          <tr><td>40</td><td>38</td><td>26</td></tr>
        </table>`;
    case 'sandalias':
      return `
        <table class="table">
          <tr><th>AR</th><th>BR</th><th>CM</th></tr>
          <tr><td>35</td><td>33</td><td>23</td></tr>
          <tr><td>36</td><td>34</td><td>23.5</td></tr>
          <tr><td>37</td><td>35</td><td>24.5</td></tr>
          <tr><td>38</td><td>36</td><td>25</td></tr>
          <tr><td>39</td><td>37</td><td>25.5</td></tr>
          <tr><td>40</td><td>37</td><td>26</td></tr>
          <tr><td>41</td><td>37</td><td>26.5</td></tr>
        </table>`;
    default:
      return `<p>Tabla de talles no disponible para este grupo.</p>`;
  }
}

// --- Inicialización ---
renderProducts(products);
renderCart();

