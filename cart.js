



let cart = JSON.parse(
    localStorage.getItem("irisCart")
) || [];


const cartItems = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartTotal = document.getElementById("cartTotal");
const cartSummary = document.getElementById("cartSummary");
const cartLayout = document.getElementById("cartLayout");

// Format prices
function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
}


async function displayCart() {

    cart = JSON.parse(
        localStorage.getItem("irisCart") || "[]"
    );

    try {

        const cartProducts = await Promise.all(
            cart.map(async item => {

                const response = await fetch(
                    `http://127.0.0.1:5000/api/products/${encodeURIComponent(item.id)}`
                );

                const data = await response.json();

                if (!response.ok || data.status !== "success") {
                    throw new Error("Unable to load product " + item.id);
                }

                const product = data.product;

                return {
                    id: product.product_id,
                    name: product.product_name,
                    category: product.category,
                    price: Number(
                        product.discounted_price || product.actual_price || 0
                    ),
                    image: product.image_url,
                    description: product.about_product,
                    quantity: Number(item.quantity)
                };

            })
        );

        const totalQuantity = cartProducts.reduce(
            (sum, product) => sum + product.quantity,
            0
        );

        const subtotal = cartProducts.reduce(
            (sum, product) =>
                sum + product.price * product.quantity,
            0
        );

        cartCount.textContent =
            `${totalQuantity} item(s) in your cart`;

        cartSubtotal.textContent = formatPrice(subtotal);
        cartTotal.textContent = formatPrice(subtotal);

        if (cartProducts.length === 0) {

            cartItems.innerHTML = "";
            emptyCart.hidden = false;
            cartSummary.hidden = true;
            cartLayout.classList.add("empty-state");

            return;
        }

        cartLayout.classList.remove("empty-state");
        emptyCart.hidden = true;
        cartSummary.hidden = false;

        cartItems.innerHTML = cartProducts.map(product => `

            <div class="cart-item">

                <a href="product-details.html?id=${encodeURIComponent(product.id)}">
                    <img
                        src="${product.image || 'https://placehold.co/400x400'}"
                        alt="${product.name}"
                    >
                </a>

                <div class="item-info">

                    <a href="product-details.html?id=${encodeURIComponent(product.id)}">
                        <h3>${product.name}</h3>
                    </a>

                    <p class="item-price">
                        ${formatPrice(product.price)}
                    </p>

                    <div class="quantity-controls">

                        <button data-action="decrease"
                            data-id="${product.id}">−</button>

                        <span>${product.quantity}</span>

                        <button data-action="increase"
                            data-id="${product.id}">+</button>

                    </div>

                    <button class="remove-button"
                        data-action="remove"
                        data-id="${product.id}">
                        Remove
                    </button>

                </div>

            </div>

        `).join("");

    } catch (error) {

        console.error("Cart Loading Error:", error);

        cartItems.innerHTML = `
            <p class="empty-message">
                Unable to load cart products. Please try again.
            </p>
        `;
    }
}

// QUANTITY AND REMOVE BUTTONS

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const productId = button.dataset.id;
    const action = button.dataset.action;

    const cartItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!cartItem) return;

    if (action === "increase") {
        cartItem.quantity++;
    }

    if (action === "decrease") {

        cartItem.quantity--;

        if (cartItem.quantity <= 0) {
            cart = cart.filter(
                item => String(item.id) !== String(productId)
            );
        }
    }

    if (action === "remove") {

        cart = cart.filter(
            item => String(item.id) !== String(productId)
        );
    }

    localStorage.setItem(
        "irisCart",
        JSON.stringify(cart)
    );

    displayCart();

});
// Demo checkout button
document.getElementById("checkoutButton")
    .addEventListener("click", function() {
        alert("This is a demo project. Checkout functionality will be added later!");
    });


displayCart();
