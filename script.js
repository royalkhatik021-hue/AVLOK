// =================================
// AVLOK 4.0 - SOCIAL MEDIA FRONTEND
// =================================

let currentUser = JSON.parse(localStorage.getItem("avlokLoggedIn"));

const getData = (key) => JSON.parse(localStorage.getItem(key) || "[]");
const saveData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// ---------- AUTHENTICATION ----------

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
    const username = document.getElementById("regUser").value.trim().toLowerCase();
    const password = document.getElementById("regPass").value;

    if (!name || !username || !password) {
        alert("Please fill all fields.");
        return;
    }

    if (!/^[a-z0-9_.]{3,20}$/.test(username)) {
        alert("Username must be 3-20 characters (letters, numbers, _ or .).");
        return;
    }

    if (password.length < 8) {
        alert("Password must be at least 8 characters.");
        return;
    }

    const users = getData("avlokUsers");

    if (users.some(u => u.username === username)) {
        alert("Username already exists.");
        return;
    }

    users.push({ name, username, password, bio: "" });
    saveData("avlokUsers", users);

    alert("Account created successfully!");
    showLogin();
}

function login() {
    const username = document.getElementById("loginUser").value.trim().toLowerCase();
    const password = document.getElementById("loginPass").value;

    const user = getData("avlokUsers").find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        alert("Incorrect username or password.");
        return;
    }

    currentUser = user;
    localStorage.setItem("avlokLoggedIn", JSON.stringify(user));
    openApp();
}

function logout() {
    localStorage.removeItem("avlokLoggedIn");
    currentUser = null;
    location.reload();
}

// ---------- APP NAVIGATION ----------

function openApp() {
    document.getElementById("authPage").classList.add("hidden");
    document.getElementById("mainApp").classList.remove("hidden");

    showPage("home");
    loadStories();
    loadFeed();
    loadProfile();
    applySavedTheme();
}

function showPage(page) {
    document.querySelectorAll("#mainApp > .page").forEach(section => {
        section.classList.add("hidden");
    });

    const target = document.getElementById(page + "Page");

    if (target) {
        target.classList.remove("hidden");
    }

    if (page === "home") loadFeed();
    if (page === "profile") loadProfile();
    if (page === "search") searchUsers();
    if (page === "notifications") loadNotifications();
    if (page === "chat") loadChatList();
    if (page === "settings") {
        document.getElementById("themeSelect").value =
            localStorage.getItem("avlokTheme") || "light";
    }
}

// ---------- POSTS ----------

function getPosts() {
    return getData("avlokPosts");
}

function createPost() {
    const file = document.getElementById("postImage").files[0];
    const caption = document.getElementById("postCaption").value.trim();

    if (!currentUser) return alert("Please login first.");
    if (!file) return alert("Please select an image.");
    if (!file.type.startsWith("image/")) return alert("Select a valid image.");
    if (file.size > 2 * 1024 * 1024) return alert("Image must be under 2 MB.");

    const reader = new FileReader();

    reader.onload = event => {
        const posts = getPosts();

        posts.unshift({
            id: Date.now(),
            username: currentUser.username,
            name: currentUser.name,
            image: event.target.result,
            caption,
            likes: [],
            comments: [],
            date: new Date().toISOString()
        });

        saveData("avlokPosts", posts);

        document.getElementById("postImage").value = "";
        document.getElementById("postCaption").value = "";

        alert("Your post has been shared!");
        showPage("home");
    };

    reader.readAsDataURL(file);
}

function loadFeed() {
    const feed = document.getElementById("feed");
    const posts = getPosts();

    feed.innerHTML = "";

    if (!posts.length) {
        feed.innerHTML = "<p>No posts yet. Share your first post!</p>";
        return;
    }

    posts.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";

        const heading = document.createElement("h3");
        heading.textContent = post.name + "  @" + post.username;

        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "Post image";

        const caption = document.createElement("p");
        caption.textContent = post.caption;

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const like = document.createElement("button");
        const liked = post.likes.includes(currentUser.username);
        like.textContent = liked ? "♥ Liked" : "♡ Like";
        like.onclick = () => toggleLike(post.id);

        const count = document.createElement("span");
        count.textContent = post.likes.length + " Likes";

        const commentButton = document.createElement("button");
        commentButton.textContent = "Comment";
        commentButton.onclick = () => addComment(post.id);

        actions.append(like, count, commentButton);
        card.append(heading, image, caption, actions);

        post.comments.forEach(comment => {
            const line = document.createElement("p");
            line.textContent = comment.username + ": " + comment.text;
            card.appendChild(line);
        });

        feed.appendChild(card);
    });
}

function toggleLike(id) {
    const posts = getPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;

    if (post.likes.includes(currentUser.username)) {
        post.likes = post.likes.filter(u => u !== currentUser.username);
    } else {
        post.likes.push(currentUser.username);
    }

    saveData("avlokPosts", posts);
    loadFeed();
}

function addComment(id) {
    const text = prompt("Write your comment:");
    if (!text || !text.trim()) return;

    const posts = getPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;

    post.comments.push({
        username: currentUser.username,
        text: text.trim()
    });

    saveData("avlokPosts", posts);
    loadFeed();
}

// ---------- STORIES ----------

function createStory() {
    const file = document.getElementById("storyImage").files[0];

    if (!file) return alert("Select a story image.");
    if (!file.type.startsWith("image/")) return alert("Select an image.");
    if (file.size > 2 * 1024 * 1024) return alert("Image must be under 2 MB.");

    const reader = new FileReader();

    reader.onload = event => {
        const stories = getData("avlokStories");

        stories.unshift({
            username: currentUser.username,
            name: currentUser.name,
            image: event.target.result,
            time: Date.now()
        });

        saveData("avlokStories", stories);

        document.getElementById("storyImage").value = "";
        alert("Story added!");
        showPage("home");
        loadStories();
    };

    reader.readAsDataURL(file);
}

function loadStories() {
    const list = document.getElementById("storyList");
    list.innerHTML = "";

    const stories = getData("avlokStories").filter(
        s => Date.now() - s.time < 24 * 60 * 60 * 1000
    );

    stories.forEach(story => {
        const item = document.createElement("div");
        item.className = "story";

        const circle = document.createElement("div");
        circle.className = "story-circle";
        circle.textContent = story.name.charAt(0).toUpperCase();
        circle.onclick = () => alert("Story by @" + story.username);

        const label = document.createElement("small");
        label.textContent = story.username;

        item.append(circle, label);
        list.appendChild(item);
    });
}

// ---------- SEARCH ----------

function searchUsers() {
    const input = document.getElementById("searchInput");
    const results = document.getElementById("searchResults");
    if (!input || !results) return;

    const query = input.value.toLowerCase().trim();
    results.innerHTML = "";

    getData("avlokUsers")
        .filter(u => u.username.includes(query) || u.name.toLowerCase().includes(query))
        .forEach(user => {
            const item = document.createElement("div");
            item.className = "post-card";
            item.textContent = user.name + "  @" + user.username;
            results.appendChild(item);
        });
}

// ---------- PROFILE ----------

function loadProfile() {
    if (!currentUser) return;

    document.getElementById("profileName").textContent = currentUser.name;
    document.getElementById("profileUsername").textContent = "@" + currentUser.username;
    document.getElementById("editName").value = currentUser.name;
    document.getElementById("editBio").value = currentUser.bio || "";

    const posts = getPosts().filter(p => p.username === currentUser.username);

    document.getElementById("postCount").textContent = posts.length;
    document.getElementById("followerCount").textContent = "0";
    document.getElementById("followingCount").textContent = "0";

    const grid = document.getElementById("myPosts");
    grid.innerHTML = "";

    posts.forEach(post => {
        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "My post";
        grid.appendChild(image);
    });
}

function saveProfile() {
    const name = document.getElementById("editName").value.trim();
    const bio = document.getElementById("editBio").value.trim();

    if (!name) return alert("Name cannot be empty.");

    const users = getData("avlokUsers");
    const user = users.find(u => u.username === currentUser.username);

    user.name = name;
    user.bio = bio;

    saveData("avlokUsers", users);

    currentUser = user;
    localStorage.setItem("avlokLoggedIn", JSON.stringify(user));

    alert("Profile updated!");
    showPage("profile");
}

// ---------- NOTIFICATIONS ----------

function loadNotifications() {
    const box = document.getElementById("notificationList");
    box.textContent = "No notifications yet. Notifications will appear here when the online system is connected.";
}

// ---------- CHAT ----------

function loadChatList() {
    const box = document.getElementById("chatList");
    box.textContent = "Chat will be available after connecting the online backend.";
}

// ---------- THEMES ----------

function changeTheme(theme) {
    localStorage.setItem("avlokTheme", theme);
    applySavedTheme();
}

function applySavedTheme() {
    const theme = localStorage.getItem("avlokTheme") || "light";

    let dark = theme === "dark";

    if (theme === "system") {
        dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    document.body.classList.toggle("dark-theme", dark);
}

// ---------- STARTUP ----------

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("searchInput");

    if (input) input.addEventListener("input", searchUsers);

    if (currentUser) {
        openApp();
    } else {
        document.getElementById("authPage").classList.remove("hidden");
        document.getElementById("mainApp").classList.add("hidden");
        applySavedTheme();
    }
});
