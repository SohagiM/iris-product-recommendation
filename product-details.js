
const products = [
    {
        id: 1,
        name: "White Sneakers",
        category: "Fashion",
        price: 2499,
        description: "Minimal sneakers designed for everyday comfort and effortless style.",
        image: "",
        rating: 4.5
    },
    {
        id: 2,
        name: "Bag",
        category: "Fashion",
        price: 1899,
        description: "A stylish everyday shoulder bag with a simple and elegant design.",
        image: "",
        rating: 4.3
    },
    {
        id: 3,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 3999,
        description: "Enjoy your favourite music with comfortable wireless headphones.",
        image: "",
        rating: 4.7
    },
    {
        id: 4,
        name: "Smart Watch",
        category: "Electronics",
        price: 5299,
        description: "A smart companion for your everyday activities and routines.",
        image: "",
        rating: 4.4
    },
    {
        id: 5,
        name: "Skincare Essentials",
        category: "Beauty",
        price: 1299,
        description: "A collection of everyday skincare essentials.",
        image: "",
        rating: 4.6
    },
    {
        id: 6,
        name: "Perfume Collection",
        category: "Beauty",
        price: 2199,
        description: "Discover a fragrance collection for different occasions.",
        image: "",
        rating: 4.5
    },
    {
        id: 7,
        name: "Ceramic Vase",
        category: "Home & Living",
        price: 899,
        description: "A decorative ceramic vase for your favourite space.",
        image: "",
        rating: 4.2
    },
    {
        id: 8,
        name: "Decorative Lamp",
        category: "Home & Living",
        price: 1599,
        description: "Create a warm and cosy atmosphere with this decorative lamp.",
        image: "",
        rating: 4.4
    },
    {
        id: 9,
        name: "The Art of Reading",
        category: "Books",
        price: 499,
        description: "A thoughtful addition to your personal reading collection.",
        image: "",
        rating: 4.3
    },
    {
        id: 10,
        name: "Creative Journaling",
        category: "Books",
        price: 399,
        description: "A journal for collecting ideas, notes and everyday thoughts.",
        image: "",
        rating: 4.6
    }
];


// GET SELECTED PRODUCT ID

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

let selectedProduct = products.find(
    product => String(product.id) === String(productId)
);


// LOAD ML PRODUCT IF NOT FOUND IN LOCAL PRODUCTS

async function loadSelectedProduct() {

    if (!selectedProduct) {

        try {

            const response = await fetch(
                `http://127.0.0.1:5000/api/products/${encodeURIComponent(productId)}`
            );

            const data = await response.json();

            if (!response.ok || data.status !== "success") {
                throw new Error("Product not found");
            }

            const mlProduct = data.product;

            selectedProduct = {
                id: mlProduct.product_id,
                name: mlProduct.product_name,
                category: mlProduct.category,
                price: mlProduct.discounted_price,
                description: mlProduct.sub_category
                    ? `Explore this ${mlProduct.sub_category} product from our collection.`
                    : "Discover this product from our collection.",
                image: mlProduct.image_url,
                rating: mlProduct.rating
            };

        } catch (error) {

            console.error("Product Loading Error:", error);

        }
    }

    // SAVE RECENTLY VIEWED PRODUCTS

    if (selectedProduct) {

        let recentlyViewed = JSON.parse(
            localStorage.getItem("irisRecentlyViewed") || "[]"
        );

        recentlyViewed = recentlyViewed.filter(
            id => String(id) !== String(selectedProduct.id)
        );

        recentlyViewed.unshift(selectedProduct.id);

        recentlyViewed = recentlyViewed.slice(0, 8);

        localStorage.setItem(
            "irisRecentlyViewed",
            JSON.stringify(recentlyViewed)
        );
    }

    displayProduct();
    displayRelatedProducts();
}



const productDetails = document.getElementById("productDetails");

let quantity = 1;

let wishlist = JSON.parse(
    localStorage.getItem("iriswishlist")
) || [];


// DISPLAY PRODUCT

function displayProduct() {

    if (!selectedProduct) {

        productDetails.innerHTML = `
            <div class="empty-message">
                <h2>Product not found</h2>
                <p>Please return to the products page.</p>
                <br>
                <a href="products.html">Explore Products</a>
            </div>
        `;

        return;
    }

    const isSaved = wishlist.includes(selectedProduct.id);

    productDetails.innerHTML = `

        <div class="main-product-image">

            <img
                src="${selectedProduct.image}"
                alt="${selectedProduct.name}"
            >

        </div>

        <div class="product-information">

            <span class="detail-category">
                ${selectedProduct.category}
            </span>

            <h1>${selectedProduct.name}</h1>

            <p class="detail-rating">
                ★★★★★ &nbsp; ${selectedProduct.rating} / 5
            </p>

            <p class="detail-price">
                ₹${selectedProduct.price.toLocaleString("en-IN")}
            </p>

            <p class="detail-description">
                ${selectedProduct.description}
            </p>

            <p class="quantity-label">Quantity</p>

            <div class="quantity-control">

                <button id="decreaseQuantity">−</button>

                <span id="quantityValue">1</span>

                <button id="increaseQuantity">+</button>

            </div>

            <div class="product-actions">

                <button class="cart-btn" id="addToCart">
                    Add to Cart
                </button>

                <button
                    class="detail-wishlist ${isSaved ? "saved" : ""}"
                    id="detailWishlist"
                    aria-pressed="${isSaved}"
                >
                    ${isSaved ? "♥ Saved to Wishlist" : "♡ Add to Wishlist"}
                </button>

            </div>

            <p class="action-message" id="actionMessage"></p>

        </div>
    `;

    attachProductEvents();

}


// QUANTITY AND PRODUCT ACTIONS

function attachProductEvents() {

    const quantityValue = document.getElementById("quantityValue");

    // DECREASE QUANTITY
    document.getElementById("decreaseQuantity").addEventListener(
        "click", () => {

            if (quantity > 1) {
                quantity--;
                quantityValue.textContent = quantity;
            }
        }
    );

    // INCREASE QUANTITY
    document.getElementById("increaseQuantity").addEventListener(
        "click", () => {

            quantity++;
            quantityValue.textContent = quantity;
        }
    );

    // ADD TO CART
    document.getElementById("addToCart").addEventListener(
        "click", () => {

            let cart = JSON.parse(
                localStorage.getItem("irisCart") || "[]"
            );

            const existingItem = cart.find(
                item => String(item.id) === String(selectedProduct.id)
            );

            if (existingItem) {

                existingItem.quantity += Number(quantity);

            } else {

                cart.push({
                    id: selectedProduct.id,
                    quantity: Number(quantity)
                });

            }

            localStorage.setItem(
                "irisCart",
                JSON.stringify(cart)
            );

            document.getElementById("actionMessage").textContent =
                "Product added to your demo cart!";
        }
    );

    // ADD TO WISHLIST
    document.getElementById("detailWishlist").addEventListener(
        "click", () => {

            if (wishlist.some(id => String(id) === String(selectedProduct.id))) {

                wishlist = wishlist.filter(
                    id => String(id) !== String(selectedProduct.id)
                );

            } else {

                wishlist.push(selectedProduct.id);

            }

            localStorage.setItem(
                "iriswishlist",
                JSON.stringify(wishlist)
            );

            const saved = wishlist.some(
                id => String(id) === String(selectedProduct.id)
            );

            const button = document.getElementById("detailWishlist");

            button.classList.toggle("saved", saved);

            button.setAttribute("aria-pressed", String(saved));

            button.textContent = saved
                ? "♥ Saved to Wishlist"
                : "♡ Add to Wishlist";

            document.getElementById("actionMessage").textContent =
                saved ? "Saved to your wishlist!" : "Removed from wishlist.";
        }
    );

}


// RELATED PRODUCTS

function displayRelatedProducts() {

    if (!selectedProduct) return;

    const relatedGrid = document.getElementById("relatedProducts");

    const related = products
        .filter(product =>
            product.category === selectedProduct.category &&
            product.id !== selectedProduct.id
        )
        .slice(0, 3);

    relatedGrid.innerHTML = "";

    related.forEach(product => {

        relatedGrid.innerHTML += `

            <article class="related-card"
                onclick="window.location.href='product-details.html?id=${product.id}'">

                <img src="${product.image}" alt="${product.name}">

                <div class="related-info">

                    <h3>${product.name}</h3>

                    <p>₹${product.price.toLocaleString("en-IN")}</p>

                </div>

            </article>

        `;

    });
}


// INITIALISE PAGE

loadSelectedProduct();
