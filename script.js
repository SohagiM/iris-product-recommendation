
// FORMAT PRICE

function formatPrice(price) {
    return "₹" + Number(price || 0).toLocaleString("en-IN");
}


// GENERATE PRODUCT CARDS

function displayProducts(productList, containerId) {

    const container = document.getElementById(containerId);

    if (!container) return;

    container.innerHTML = "";

    if (productList.length === 0) {
        container.innerHTML = "<p>No products found.</p>";
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        const productLink = `product-details.html?id=${encodeURIComponent(product.id)}`;

        card.innerHTML = `
            <div class="product-image">

                <a href="${productLink}">
                    <img src="${product.image}"
                         alt="${product.name}"
                         loading="lazy"
                         onerror="this.src='https://placehold.co/400x400'">
                </a>

                <button class="wishlist-btn"
                    aria-label="Add ${product.name} to wishlist"
                    aria-pressed="false"
                    onclick="toggleWishlist(this, '${product.id}')">

                    <i class="fa-regular fa-heart"></i>

                </button>

            </div>

            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3>
                    <a href="${productLink}">
                        ${product.name}
                    </a>
                </h3>

                <span class="product-price">
                    ${formatPrice(product.price)}
                </span>

            </div>
        `;

        container.appendChild(card);

    });
}


// WISHLIST FUNCTION

function toggleWishlist(button, productId) {

    let wishlist = JSON.parse(
        localStorage.getItem("iriswishlist") || "[]"
    );

    const existingIndex = wishlist.findIndex(
        id => String(id) === String(productId)
    );

    if (existingIndex !== -1) {
        wishlist.splice(existingIndex, 1);
    } else {
        wishlist.push(productId);
    }

    localStorage.setItem("iriswishlist", JSON.stringify(wishlist));

    const active = wishlist.some(
        id => String(id) === String(productId)
    );

    button.classList.toggle("active", active);

    const icon = button.querySelector("i");

    icon.className = active
        ? "fa-solid fa-heart"
        : "fa-regular fa-heart";

    button.setAttribute("aria-pressed", String(active));
}


// LOAD PRODUCTS FROM ORIGINAL DATASET

async function loadHomepageProducts(searchTerm = "") {

    const container = document.getElementById("trendingProducts");

    if (!container) return;

    container.innerHTML = "<p>Loading products...</p>";

    try {

        const url = new URL(
            "http://127.0.0.1:5000/api/products"
        );

        url.searchParams.set("limit", "12");
        url.searchParams.set("page", "1");

        if (searchTerm.trim()) {
            url.searchParams.set("search", searchTerm.trim());
        }

        const response = await fetch(url);

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load products");
        }

        const formattedProducts = data.products.map(product => ({
            id: product.product_id,
            name: product.product_name,
            category: product.category,
            price: Number(product.discounted_price || product.actual_price || 0),
            image: product.image_url || "https://placehold.co/400x400"
        }));

        displayProducts(formattedProducts, "trendingProducts");

    } catch (error) {

        console.error("Product Loading Error:", error);

        container.innerHTML =
            "<p>Unable to load products. Please try again.</p>";
    }
}


// SEARCH FUNCTION

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("input", function() {

        loadHomepageProducts(this.value);

    });

}


// INITIAL PAGE LOAD

loadHomepageProducts();







// ML-BASED HOMEPAGE RECOMMENDATIONS

async function loadHomepageRecommendations() {

    const container = document.getElementById("recommendedProducts");

    if (!container) return;

    container.innerHTML = "<p>Loading recommendations...</p>";

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/recommendations?product_id=P00016&user_id=U2419&top_n=5"
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error(data.message || "Unable to load recommendations");
        }

        const recommended = data.recommendations;

        if (!recommended || recommended.length === 0) {
            container.innerHTML = "<p>No recommendations available.</p>";
            return;
        }

        container.innerHTML = recommended.map(product => `
            <div class="product-card">

                <div class="product-image">

                    <a href="product-details.html?id=${encodeURIComponent(product.product_id)}">
                        <img
                            src="${product.image_url || 'https://placehold.co/400x400'}"
                            alt="${product.product_name}"
                            loading="lazy"
                            onerror="this.src='https://placehold.co/400x400'"
                        >
                    </a>

                    <button
                        class="wishlist-btn"
                        aria-label="Add ${product.product_name} to wishlist"
                        aria-pressed="false"
                        onclick="toggleWishlist(this, '${product.product_id}')">

                        <i class="fa-regular fa-heart"></i>

                    </button>

                </div>

                <div class="product-info">

                    <span class="product-category">
                        ${product.category}
                    </span>

                    <h3>
                        <a href="product-details.html?id=${encodeURIComponent(product.product_id)}">
                            ${product.product_name}
                        </a>
                    </h3>

                    <span class="product-price">
                        ${formatPrice(Number(product.discounted_price))}
                    </span>

                    <p>⭐ ${product.rating}</p>

                </div>

            </div>
        `).join("");

    } catch (error) {

        console.error("Homepage Recommendation Error:", error);

        container.innerHTML =
            "<p>Unable to load recommendations. Please try again.</p>";
    }
}

loadHomepageRecommendations();


//SLIDESHOW

const slides = [
    {
        category: "Fashion",
        tag: "STYLE YOUR WAY",
        title: "Wear your<br>personality.",
        description: "Discover outfits, accessories and styles that make every day feel special.",
        image: "./night_fashion_horizontal_hd.jpg"
    },
    {
        category: "Electronics",
        tag: "UPGRADE YOUR WORLD",
        title: "Technology<br>meets lifestyle.",
        description: "Explore gadgets and everyday technology that make life easier.",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1800&q=85"
    },
    {
        category: "Beauty",
        tag: "YOUR BEAUTY EDIT",
        title: "A little glow<br>goes a long way.",
        description: "Find your beauty essentials, skincare favourites and more.",
        image: "./WhatsApp Image 2026-12-13 at 18.12.10.jpeg"
    },
    {
        category: "Home & Living",
        tag: "MAKE YOURSELF AT HOME",
        title: "Spaces that<br>feel like you.",
        description: "Discover little details that make your space feel more personal.",
        image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85"
    },
    {
        category: "Books",
        tag: "TURN THE PAGE",
        title: "Find your next<br>great read.",
        description: "Explore stories, ideas and books worth making time for.",
        image: "./WhatsApp Image 2026-12-13 at 18.20.44.jpeg"
    }
];

let currentSlide = 0;
let slideshowTimer;

const heroBackground = document.getElementById("heroBackground");
const heroTag = document.getElementById("heroTag");
const heroTitle = document.getElementById("heroTitle");
const heroDescription = document.getElementById("heroDescription");
const slideCounter = document.getElementById("slideCounter");
const heroProgress = document.getElementById("heroProgress");

const categoryTabs = document.querySelectorAll(".category-tab");

function showSlide(index) {
    currentSlide = index;

    const slide = slides[currentSlide];

    heroBackground.style.backgroundImage = `url("${slide.image}")`;
    heroTag.textContent = slide.tag;
    heroTitle.innerHTML = slide.title;
    heroDescription.textContent = slide.description;

    slideCounter.textContent =
        `0${currentSlide + 1} / 0${slides.length}`;

    categoryTabs.forEach((tab, i) => {
        tab.classList.toggle("active", i === currentSlide);
    });

    // Restart the progress animation
    heroProgress.style.animation = "none";
    void heroProgress.offsetWidth;
    heroProgress.style.animation = "slideProgress 5s linear";
}

function nextRandomSlide() {
    let nextIndex;

    do {
        nextIndex = Math.floor(Math.random() * slides.length);
    } while (nextIndex === currentSlide);

    showSlide(nextIndex);
}

function startSlideshow() {
    clearInterval(slideshowTimer);

    slideshowTimer = setInterval(() => {
        nextRandomSlide();
    }, 5000);
}

// Category buttons
categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        const index = Number(tab.dataset.slide);
        showSlide(index);
        startSlideshow();
    });
});

// Previous and next buttons
document.getElementById("nextSlide").addEventListener("click", () => {
    nextRandomSlide();
    startSlideshow();
});

document.getElementById("prevSlide").addEventListener("click", () => {
    const previousIndex =
        (currentSlide - 1 + slides.length) % slides.length;

    showSlide(previousIndex);
    startSlideshow();
});

// Start the slideshow
showSlide(0);
startSlideshow();
const newsletterEmail = document.getElementById("newsletterEmail");
const subscribeBtn = document.getElementById("subscribeBtn");

if (newsletterEmail && subscribeBtn) {

    subscribeBtn.addEventListener("click", function () {

        const email = newsletterEmail.value.trim();

        if (email === "") {
            alert("Please enter your email address.");
            return;
        }

        if (!newsletterEmail.checkValidity()) {
            alert("Please enter a valid email address.");
            return;
        }

        alert("Thank you for subscribing to iris!");

        newsletterEmail.value = "";

    });
}
