// AVLOK SOCIAL APP

let currentUser = JSON.parse(localStorage.getItem("avlokLoggedIn"));

function showPage(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });

    const selected = document.getElementById(page + "Page");

    if (selected) {
        selected.classList.remove("hidden");
    }

    if (page === "profile") loadProfile();
    if (page === "home") loadFeed();
    if (page === "search") searchUsers();
}

function getPosts() {
    return JSON.parse(localStorage.getItem("avlokPosts")) || [];
}

function createPost() {
    const file = document.getElementById("postImage").files[0];
    const caption = document.getElementById("postCaption").value.trim();

    if (!currentUser) {
        alert("Please login first!");
        return;
    }

    if (!file) {
        alert("Please select a photo!");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image!");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Please select an image smaller than 2 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {
        const posts = getPosts();

        posts.unshift({
            id: Date.now(),
            username: currentUser.username,
            name: currentUser.name,
            image: event.target.result,
            caption: caption,
            likes: []
        });

        localStorage.setItem("avlokPosts", JSON.stringify(posts));

        document.getElementById("postImage").value = "";
        document.getElementById("postCaption").value = "";

        alert("Post shared successfully!");

        showPage("home");
    };

    reader.readAsDataURL(file);
}

function loadFeed() {
    const feed = document.getElementById("feed");
    const posts = getPosts();

    feed.innerHTML = "";

    if (posts.length === 0) {
        feed.innerHTML = "<p>No posts yet. Create your first post!</p>";
        return;
    }

    posts.forEach(post => {
        const liked = currentUser &&
            post.likes.includes(currentUser.username);

        const card = document.createElement("div");
        card.className = "post-card";

        const heading = document.createElement("h3");
        heading.textContent = post.name + " (@" + post.username + ")";

        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "User post";

        const caption = document.createElement("p");
        caption.textContent = post.caption;

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const likeButton = document.createElement("button");
        likeButton.textContent = liked ? "♥ Liked" : "♡ Like";
        likeButton.onclick = () => toggleLike(post.id);

        const count = document.createElement("span");
        count.textContent = post.likes.length + " Likes";

        actions.append(likeButton, count);
        card.append(heading, image, caption, actions);
        feed.appendChild(card);
    });
}

function toggleLike(id) {
    if (!currentUser) {
        alert("Please login first!");
        return;
    }

    const posts = getPosts();
    const post = posts.find(p => p.id === id);

    if (!post) return;

    if (post.likes.includes(currentUser.username)) {
        post.likes = post.likes.filter(
            username => username !== currentUser.username
        );
    } else {
        post.likes.push(currentUser.username);
    }

    localStorage.setItem("avlokPosts", JSON.stringify(posts));
    loadFeed();
}

function searchUsers() {
    const input = document.getElementById("searchInput");
    const results = document.getElementById("searchResults");

    if (!input || !results) return;

    const query = input.value.toLowerCase().trim();

    const users = JSON.parse(localStorage.getItem("avlokUsers")) || [];

    results.innerHTML = "";

    users.filter(user =>
        user.username.toLowerCase().includes(query) ||
        user.name.toLowerCase().includes(query)
    ).forEach(user => {
        const item = document.createElement("p");
        item.className = "post-card";
        item.textContent = user.name + " (@" + user.username + ")";
        results.appendChild(item);
    });
}

function loadProfile() {
    if (!currentUser) return;

    document.getElementById("profileName").textContent =
        currentUser.name;

    document.getElementById("profileUsername").textContent =
        "@" + currentUser.username;

    const posts = getPosts().filter(
        post => post.username === currentUser.username
    );

    const container = document.getElementById("myPosts");
    container.innerHTML = "<h3>My Posts: " + posts.length + "</h3>";

    posts.forEach(post => {
        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "My post";
        image.style.width = "100%";
        image.style.marginTop = "10px";
        container.appendChild(image);
    });
}

function logout() {
    localStorage.removeItem("avlokLoggedIn");
    currentUser = null;
    window.location.reload();
}

// Search while typing
document.addEventListener("DOMContentLoaded", function() {
    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", searchUsers);
    }

    currentUser = JSON.parse(localStorage.getItem("avlokLoggedIn"));

    if (currentUser) {
        showPage("home");
    } else {
        alert("Please login to use AVLOK.");
    }
});
