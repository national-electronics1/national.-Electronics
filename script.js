const SHEET_URL =
"https://docs.google.com/spreadsheets/d/e/2PACX-1vRqEShyh--y9g-g-qTWs6ciJANzsrMQvaxsUC72TdH2QpGxx5a4wzJMKNXb0rOKkiolOGH2X71Tr-FE/pub?gid=0&single=true&output=csv";

let cart = [];
let allProducts = [];

// LOAD PRODUCTS FROM GOOGLE SHEET
async function loadProducts() {
    try {
        const response = await fetch(SHEET_URL);
        const csv = await response.text();

        const rows = csv.trim().split("\n").slice(1);

        const grid = document.getElementById("product-grid");
        grid.innerHTML = "";

        rows.forEach(row => {
            const cols = row.split(",");

            const name = cols[0]?.trim();
            const price = parseFloat(cols[1]) || 0;
            const image = cols[2]?.trim();

            grid.innerHTML += `
                <div class="card">
                    <img src="${image}" alt="${name}">
                    <h3>${name}</h3>
                    <p class="price">₹${price}</p>
                    <button onclick="addToCart('${name}', ${price})">
                        Add to Cart
                    </button>
                </div>
            `;
        });

        refreshSearch();
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

window.onload = function () {
    loadProducts();
};

// BUILD SEARCH INDEX
function refreshSearch() {
    allProducts = [];

    document.querySelectorAll(".card").forEach(card => {
        const name = card.querySelector("h3").innerText;

        allProducts.push({
            element: card,
            name: name.toLowerCase()
        });
    });
}

// SEARCH PRODUCTS
function searchProducts() {
    const query = document
        .getElementById("search")
        .value
        .toLowerCase();

    allProducts.forEach(product => {
        if (product.name.includes(query)) {
            product.element.style.display = "block";
        } else {
            product.element.style.display = "none";
        }
    });
}

// ADD TO CART
function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name,
            price,
            quantity: 1
        });
    }

    updateCart();
}

// INCREASE QUANTITY
function increaseQty(index) {
    cart[index].quantity++;
    updateCart();
}

// DECREASE QUANTITY
function decreaseQty(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }

    updateCart();
}

// REMOVE ITEM
function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

// UPDATE CART
function updateCart() {

    document.getElementById("cart-count").innerText =
        cart.reduce((sum, item) => sum + item.quantity, 0);

    let html = "";
    let total = 0;

    cart.forEach((item, index) => {

        html += `
        <div class="cart-item">

            <span>${item.name}</span>

            <div class="qty-control">
                <button onclick="decreaseQty(${index})">-</button>

                <span>${item.quantity}</span>

                <button onclick="increaseQty(${index})">+</button>
            </div>

            <span>₹${item.price * item.quantity}</span>

            <button onclick="removeItem(${index})">
                ❌
            </button>

        </div>
        `;

        total += item.price * item.quantity;
    });

    document.getElementById("cart-items").innerHTML = html;
    document.getElementById("cart-total").innerText =
        "Total: ₹" + total;
}

// WHATSAPP ORDER
function orderWhatsApp() {

    if (cart.length === 0) {
        alert("Cart is empty");
        return;
    }

    let total = 0;
    let message = "🛒 Order Details:%0A";

    cart.forEach(item => {
        message +=
            `${item.name} x${item.quantity} - ₹${item.price * item.quantity}%0A`;

        total += item.price * item.quantity;
    });

    message += `%0ATotal: ₹${total}`;

    const phone = "917384650732";

    window.open(
        `https://wa.me/${phone}?text=${message}`,
        "_blank"
    );
}

// EMAIL ORDER
function orderEmail() {

    if (cart.length === 0) {
        alert("Cart is empty");
        return;
    }

    let total = 0;
    let body = "Order Details:%0A%0A";

    cart.forEach(item => {

        body +=
            `${item.name} x${item.quantity} - ₹${item.price * item.quantity}%0A`;

        total += item.price * item.quantity;
    });

    body += `%0ATotal: ₹${total}`;

    const email =
        "national.electronics.ray@gmail.com";

    const gmailLink =
        `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=Order from Ray Electronics&body=${body}`;

    window.open(gmailLink, "_blank");
}