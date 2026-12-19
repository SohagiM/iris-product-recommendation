
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

const editProfileBtn = document.getElementById("editProfileBtn");
const logoutBtn = document.getElementById("logoutBtn");

// Load saved profile information
const savedProfile = JSON.parse(
    localStorage.getItem("irisProfile") || "null"
);

if (savedProfile) {
    profileName.textContent = savedProfile.name;
    profileEmail.textContent = savedProfile.email;
}

// Edit Profile button
editProfileBtn.addEventListener("click", function () {

    const newName = prompt(
        "Enter your name:",
        profileName.textContent
    );

    if (newName === null) return;

    const newEmail = prompt(
        "Enter your email:",
        profileEmail.textContent
    );

    if (newEmail === null) return;

    // Validate information
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (newName.trim() === "") {
        alert("Please enter your name.");
        return;
    }

    if (!emailPattern.test(newEmail.trim())) {
        alert("Please enter a valid email address.");
        return;
    }

    // Save profile information
    const updatedProfile = {
        name: newName.trim(),
        email: newEmail.trim()
    };

    localStorage.setItem(
        "irisProfile",
        JSON.stringify(updatedProfile)
    );

    // Update profile page
    profileName.textContent = updatedProfile.name;
    profileEmail.textContent = updatedProfile.email;

    alert("Your profile has been updated!");
});

// Logout button
logoutBtn.addEventListener("click", function () {

    const confirmLogout = confirm(
        "Are you sure you want to log out?"
    );

    if (confirmLogout) {
        localStorage.removeItem("irisProfile");

        window.location.href = "login.html";
    }
});
