// AVLOK - Login & Registration System

function showRegister() {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("registerBox").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("registerBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}

function register() {
    const name = document.getElementById("regName").value.trim();
    const username = document.getElementById("regUser").value.trim();
    const password = document.getElementById("regPass").value;

    if (!name || !username || !password) {
        alert("Please fill all fields!");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("avlokUsers")) || [];

    const exists = users.find(user => user.username.toLowerCase() === username.toLowerCase());

    if (exists) {
        alert("Username already exists!");
        return;
    }

    users.push({
        name: name,
        username: username,
        password: password
    });

    localStorage.setItem("avlokUsers", JSON.stringify(users));

    alert("Account Created Successfully!");

    document.getElementById("regName").value = "";
    document.getElementById("regUser").value = "";
    document.getElementById("regPass").value = "";

    showLogin();
}

function login() {
    const username = document.getElementById("loginUser").value.trim();
    const password = document.getElementById("loginPass").value;

    let users = JSON.parse(localStorage.getItem("avlokUsers")) || [];

    const user = users.find(u =>
        u.username.toLowerCase() === username.toLowerCase() &&
        u.password === password
    );

    if (!user) {
        alert("Invalid Username or Password!");
        return;
    }

    localStorage.setItem("avlokLoggedIn", JSON.stringify(user));

    showHome(user);
}

function showHome(user) {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("registerBox").classList.add("hidden");
    document.getElementById("homeBox").classList.remove("hidden");

    document.getElementById("welcomeText").innerText =
        "Welcome, " + user.name + "!";
}

function logout() {
    localStorage.removeItem("avlokLoggedIn");

    document.getElementById("homeBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", function () {
    const savedUser = JSON.parse(localStorage.getItem("avlokLoggedIn"));

    if (savedUser) {
        showHome(savedUser);
    }
});
