
// PRODUCT DATA FROM ORIGINAL DATASET

let products = [];

let wishlist = JSON.parse(
    localStorage.getItem("iriswishlist") || "[]"
);


// GET HTML ELEMENTS

const productGrid = document.getElementById("productGrid");
const productSearch = document.getElementById("productSearch");
const sortProducts = document.getElementById("sortProducts");
const productCount = document.getElementById("productCount");
const filterButtons = document.querySelectorAll(".filter-btn");

const urlParams = new URLSearchParams(window.location.search);

let selectedCategory = urlParams.get("category") || "All";


// FORMAT PRICE

function formatPrice(price) {
    return "₹" + Number(price || 0).toLocaleString("en-IN");
}


// LOAD ALL PRODUCTS FROM BACKEND

async function loadAllProducts() {

    productGrid.innerHTML = "<p>Loading products...</p>";

    try {

        const baseURL = "http://127.0.0.1:5000/api/products";

        // Load first page
        const firstResponse = await fetch(`${baseURL}?limit=100&page=1`);
        const firstData = await firstResponse.json();

        if (!firstResponse.ok || firstData.status !== "success") {
            throw new Error("Unable to load products");
        }

        let allProducts = [...firstData.products];

        // Load remaining pages
        const totalPages = firstData.total_pages;

        const remainingRequests = [];

        for (let page = 2; page <= totalPages; page++) {

            remainingRequests.push(
                fetch(`${baseURL}?limit=100&page=${page}`)
                    .then(response => {
                        if (!response.ok) {
                            throw new Error("Unable to load page " + page);
                        }
                        return response.json();
                    })
            );
        }

        const remainingData = await Promise.all(remainingRequests);

        remainingData.forEach(data => {
            allProducts.push(...data.products);
        });

        // Convert backend data into frontend format
        products = allProducts.map(product => ({
            id: String(product.product_id),
            name: product.product_name,
            category: product.category,
            price: Number(
                product.discounted_price || product.actual_price || 0
            ),
            description: product.about_product || "Discover this product.",
            image: product.image_url || "https://placehold.co/400x400"
        }));

        updateProducts();

        console.log("Total products loaded:", products.length);

    } catch (error) {

        console.error("Product Loading Error:", error);

        productGrid.innerHTML =
            "<p>Unable to load products. Please check your backend.</p>";
    }
}


// DISPLAY PRODUCTS

function displayProducts(productList) {

    productGrid.innerHTML = "";

    productCount.textContent =
        `${productList.length} products found`;

    if (productList.length === 0) {

        productGrid.innerHTML = `
            <div class="empty-message">
                <h3>No products found</h3>
                <p>Try another search or category.</p>
            </div>
        `;

        return;
    }

    productList.forEach(product => {

        const isSaved = wishlist.some(
            id => String(id) === String(product.id)
        );

        const productCard = document.createElement("article");

        productCard.className = "product-card";

        const productLink =
            `product-details.html?id=${encodeURIComponent(product.id)}`;

        productCard.innerHTML = `

            <div class="product-image">

                <a href="${productLink}" class="product-image-link">

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                        loading="lazy"
                        onerror="this.src='https://placehold.co/400x400'"
                    >

                </a>

                <span class="product-category">
                    ${product.category}
                </span>

                <button
                    class="wishlist-btn ${isSaved ? "saved" : ""}"
                    data-id="${product.id}"
                    aria-label="Add ${product.name} to wishlist"
                    aria-pressed="${isSaved}"
                >
                    ${isSaved ? "♥" : "♡"}
                </button>

            </div>

            <div class="product-info">

                <h3>
                    <a href="${productLink}" class="product-link">
                        ${product.name}
                    </a>
                </h3>

                <p class="product-price">
                    ${formatPrice(product.price)}
                </p>

                <p class="product-description">
                    ${product.description}
                </p>

            </div>

        `;

        productGrid.appendChild(productCard);

    });
}


// FILTER, SEARCH AND SORT

function updateProducts() {

    const searchText = productSearch
        ? productSearch.value.toLowerCase().trim()
        : "";

    let filteredProducts = products.filter(product => {

        const category = product.category.toLowerCase();

        const matchesCategory =
            selectedCategory === "All" ||
            category.includes(selectedCategory.toLowerCase()) ||
            selectedCategory.toLowerCase().includes(category);

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            category.includes(searchText);

        return matchesCategory && matchesSearch;

    });


    // SORT PRODUCTS

    const sortValue = sortProducts ? sortProducts.value : "";

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    }

    else if (sortValue === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    }

    else if (sortValue === "name") {

        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    }

    displayProducts(filteredProducts);
}


// CATEGORY BUTTONS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        updateProducts();

    });

});


// SEARCH

if (productSearch) {

    productSearch.addEventListener("input", updateProducts);

}


// SORT

if (sortProducts) {

    sortProducts.addEventListener("change", updateProducts);

}


// WISHLIST BUTTONS

productGrid.addEventListener("click", event => {

    const button = event.target.closest(".wishlist-btn");

    if (!button) return;

    const productId = String(button.dataset.id);

    const existingIndex = wishlist.findIndex(
        id => String(id) === productId
    );

    if (existingIndex !== -1) {

        wishlist.splice(existingIndex, 1);

    } else {

        wishlist.push(productId);

    }

    localStorage.setItem(
        "iriswishlist",
        JSON.stringify(wishlist)
    );

    updateProducts();

});
// SET ACTIVE CATEGORY BUTTON FROM URL

filterButtons.forEach(button => {

    button.classList.toggle(
        "active",
        button.dataset.category === selectedCategory
    );

});



loadAllProducts();
