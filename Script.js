// AVLOK App JavaScript

document.addEventListener("DOMContentLoaded", function () {

    console.log("AVLOK App Started!");

    const mainContent = document.getElementById("mainContent");

    if (mainContent) {
        mainContent.innerHTML = `
            <div class="welcome-box">
                <h2>Welcome to AVLOK</h2>
                <p>Your Social World</p>
                <button id="startBtn">Get Started</button>
            </div>
        `;

        document.getElementById("startBtn").addEventListener("click", function () {
            alert("Welcome to AVLOK!");
        });
    }

    // PWA Service Worker Registration
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function () {
                console.log("Service Worker Registered");
            })
            .catch(function (error) {
                console.log("Service Worker Error:", error);
            });
    }

});
