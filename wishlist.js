
// GET HTML ELEMENTS

const wishlistGrid = document.getElementById("wishlistGrid");
const emptyWishlist = document.getElementById("emptyWishlist");
const wishlistCount = document.getElementById("wishlistCount");


// GET SAVED WISHLIST

let wishlist = JSON.parse(
    localStorage.getItem("iriswishlist") || "[]"
);


// DISPLAY WISHLIST

async function displayWishlist() {

    wishlist = JSON.parse(
        localStorage.getItem("iriswishlist") || "[]"
    );

    if (wishlist.length === 0) {

        wishlistGrid.innerHTML = "";
        wishlistCount.textContent = "0 saved product(s)";
        emptyWishlist.hidden = false;
        return;
    }

    wishlistGrid.innerHTML = "<p>Loading wishlist...</p>";

    try {

        const savedProducts = await Promise.all(

            wishlist.map(async id => {

                const response = await fetch(
                    `http://127.0.0.1:5000/api/products/${encodeURIComponent(id)}`
                );

                const data = await response.json();

                if (!response.ok || data.status !== "success") {
                    return null;
                }

                const product = data.product;

                return {
                    id: product.product_id,
                    name: product.product_name,
                    category: product.category,
                    price: Number(
                        product.discounted_price ||
                        product.actual_price ||
                        0
                    ),
                    image: product.image_url,
                    description: product.about_product
                };

            })

        );

        const validProducts = savedProducts.filter(Boolean);

        wishlistCount.textContent =
            `${validProducts.length} saved product(s)`;

        if (validProducts.length === 0) {

            wishlistGrid.innerHTML = "";
            emptyWishlist.hidden = false;
            return;
        }

        emptyWishlist.hidden = true;

        wishlistGrid.innerHTML = validProducts.map(product => `

            <div class="wishlist-card">

                <a href="product-details.html?id=${encodeURIComponent(product.id)}">

                    <img
                        src="${product.image || 'https://placehold.co/400x400'}"
                        alt="${product.name}"
                        loading="lazy"
                        onerror="this.src='https://placehold.co/400x400'"
                    >

                </a>

                <div class="wishlist-info">

                    <a href="product-details.html?id=${encodeURIComponent(product.id)}">

                        <h3>${product.name}</h3>

                    </a>

                    <p>${product.category}</p>

                    <p>₹${product.price.toLocaleString("en-IN")}</p>

                    <button
                        class="remove-button"
                        data-id="${product.id}">
                        Remove from Wishlist
                    </button>

                </div>

            </div>

        `).join("");

    } catch (error) {

        console.error("Wishlist Loading Error:", error);

        wishlistGrid.innerHTML =
            "<p>Unable to load wishlist products. Please try again.</p>";

    }
}


// REMOVE PRODUCTS FROM WISHLIST

wishlistGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".remove-button");

    if (!button) return;

    const productId = button.dataset.id;

    wishlist = wishlist.filter(
        id => String(id) !== String(productId)
    );

    localStorage.setItem(
        "iriswishlist",
        JSON.stringify(wishlist)
    );

    displayWishlist();

});


// INITIAL LOAD

displayWishlist();
