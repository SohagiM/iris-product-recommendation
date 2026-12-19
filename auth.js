
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// LOGIN FORM
if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            alert("Please fill in all the fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const users = JSON.parse(
            localStorage.getItem("irisUsers") || "[]"
        );

        const user = users.find(
            item => item.email.toLowerCase() === email.toLowerCase()
                && item.password === password
        );

        if (!user) {
            alert("Invalid email or password. Please register first.");
            return;
        }

        localStorage.setItem("irisProfile", JSON.stringify({
            name: user.name,
            email: user.email
        }));

        alert("Login successful!");

        window.location.href = "index.html";
    });
}

// REGISTER FORM
if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;

        if (!name || !email || !password) {
            alert("Please fill in all the fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        const users = JSON.parse(
            localStorage.getItem("irisUsers") || "[]"
        );

        const existingUser = users.find(
            item => item.email.toLowerCase() === email.toLowerCase()
        );

        if (existingUser) {
            alert("This email is already registered. Please log in.");
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        localStorage.setItem("irisUsers", JSON.stringify(users));

        alert("Registration successful! Please log in.");

        window.location.href = "login.html";
    });
}
