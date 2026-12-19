


// DISPLAY PRODUCTS


function displayProducts(productList, containerId) {

    const container = document.getElementById(containerId);

    if (!container) return;

    if (productList.length === 0) {
        container.innerHTML = `
            <p class="empty-message">No products available right now.</p>
        `;
        return;
    }

    container.innerHTML = productList.map(product => `
        <div class="product-card">

            <a href="product-details.html?id=${encodeURIComponent(product.id)}">
                <img
                    src="${product.image || 'https://placehold.co/400x400'}"
                    alt="${product.name}"
                    class="product-image"
                >
            </a>

            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3 class="product-name">
                    <a href="product-details.html?id=${encodeURIComponent(product.id)}">
                        ${product.name}
                    </a>
                </h3>

                <p class="product-price">
                    ₹${Number(product.price).toLocaleString("en-IN")}
                </p>

            </div>

        </div>
    `).join("");
}

// ML-BASED RECOMMENDED PRODUCTS

async function loadMLRecommendations() {

    const container = document.getElementById("recommendedGrid");

    if (!container) return;

    container.innerHTML = `
        <p class="empty-message">Loading recommendations...</p>
    `;

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/recommendations?product_id=P00016&user_id=U2419&top_n=5"
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error(data.message || "Unable to load recommendations");
        }

        const recommendedProducts = data.recommendations;

        if (!recommendedProducts || recommendedProducts.length === 0) {
            container.innerHTML = `
                <p class="empty-message">No recommendations available.</p>
            `;
            return;
        }

        container.innerHTML = recommendedProducts.map(product => `

            <div class="product-card">

                <a href="product-details.html?id=${encodeURIComponent(product.product_id)}">
                    <img
                        src="${product.image_url || 'https://placehold.co/400x400'}"
                        alt="${product.product_name}"
                        class="product-image"
                    >
                </a>

                <div class="product-info">

                    <span class="product-category">
                        ${product.category}
                    </span>

                    <h3 class="product-name">
                        <a href="product-details.html?id=${encodeURIComponent(product.product_id)}">
                            ${product.product_name}
                        </a>
                    </h3>

                    <p class="product-price">
                        ₹${Number(product.discounted_price).toLocaleString("en-IN")}
                    </p>

                    <p>⭐ ${product.rating}</p>

                </div>

            </div>

        `).join("");

    } catch (error) {

        console.error("Recommendation Error:", error);

        container.innerHTML = `
            <p class="empty-message">
                Unable to load recommendations. Please try again.
            </p>
        `;
    }
}

loadMLRecommendations();

// TRENDING PRODUCTS

// TRENDING PRODUCTS

async function loadTrendingProducts() {

    const container = document.getElementById("trendingGrid");

    if (!container) return;

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/products?limit=4&page=1"
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load trending products");
        }

        const trendingProducts = data.products.map(product => ({
            id: product.product_id,
            name: product.product_name,
            category: product.category,
            price: Number(product.discounted_price || product.actual_price || 0),
            image: product.image_url
        }));

        displayProducts(trendingProducts, "trendingGrid");

    } catch (error) {

        console.error("Trending Products Error:", error);

        container.innerHTML = `
            <p class="empty-message">
                Unable to load trending products.
            </p>
        `;
    }
}

loadTrendingProducts();






// RECENTLY VIEWED PRODUCTS


// RECENTLY VIEWED PRODUCTS

async function loadRecentlyViewed() {

    const container = document.getElementById("recentGrid");

    if (!container) return;

    const recentlyViewed = JSON.parse(
        localStorage.getItem("irisRecentlyViewed") || "[]"
    );

    if (recentlyViewed.length === 0) {
        displayProducts([], "recentGrid");
        return;
    }

    try {

        const recentProducts = await Promise.all(

            recentlyViewed.map(async id => {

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
                    price: Number(product.discounted_price || product.actual_price || 0),
                    image: product.image_url
                };

            })

        );

        displayProducts(
            recentProducts.filter(Boolean),
            "recentGrid"
        );

    } catch (error) {

        console.error("Recently Viewed Error:", error);

        container.innerHTML = `
            <p class="empty-message">
                Unable to load recently viewed products.
            </p>
        `;
    }
}

loadRecentlyViewed();
window.addEventListener("load", function () {

    if (window.location.hash === "#recentlyViewed") {

        setTimeout(function () {

            const section = document.getElementById("recentlyViewed");

            if (section) {
                section.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        }, 500);

    }

});

