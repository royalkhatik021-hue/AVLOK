// ======================================
// AVLOK 4.0 - MAIN JAVASCRIPT
// ======================================

const $ = id => document.getElementById(id);

function getData(key, fallback = []) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let users = getData("avlokUsers");
let posts = getData("avlokPosts");
let stories = getData("avlokStories");
let notifications = getData("avlokNotifications");

let currentUser = getData("avlokCurrentUser", null);

// ======================================
// LOGIN AND REGISTER
// ======================================

function showRegister() {
    $("loginBox").style.display = "none";
    $("registerBox").style.display = "block";
}

function showLogin() {
    $("registerBox").style.display = "none";
    $("loginBox").style.display = "block";
}

function register() {
    const name = $("regName").value.trim();
    const username = $("regUsername").value.trim().toLowerCase();
    const password = $("regPassword").value;

    if (!name || !username || !password) {
        alert("Please fill all details.");
        return;
    }

    if (username.includes(" ")) {
        alert("Username में space नहीं होना चाहिए।");
        return;
    }

    if (password.length < 6) {
        alert("Password कम से कम 6 characters का होना चाहिए।");
        return;
    }

    if (users.some(u => u.username === username)) {
        alert("यह Username पहले से मौजूद है।");
        return;
    }

    const user = {
        id: Date.now().toString(),
        name,
        username,
        password,
        bio: "",
        following: [],
        followers: []
    };

    users.push(user);
    saveData("avlokUsers", users);

    alert("Account successfully created!");
    $("regName").value = "";
    $("regUsername").value = "";
    $("regPassword").value = "";

    showLogin();
}

function login() {
    const username = $("loginUsername").value.trim().toLowerCase();
    const password = $("loginPassword").value;

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        alert("Incorrect username or password.");
        return;
    }

    currentUser = user;
    saveData("avlokCurrentUser", currentUser);
    openApp();
}

function logout() {
    currentUser = null;
    localStorage.removeItem("avlokCurrentUser");

    $("mainApp").style.display = "none";
    $("authPage").style.display = "flex";
    showLogin();
}

// ======================================
// APP NAVIGATION
// ======================================

function openApp() {
    if (!currentUser) return;

    $("authPage").style.display = "none";
    $("mainApp").style.display = "block";

    loadFeed();
    loadStories();
    loadProfile();
    loadNotifications();
    loadChatList();
    applySavedTheme();

    showPage("homePage");
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.style.display = "none";
    });

    const page = $(pageId);

    if (page) {
        page.style.display = "block";
    }

    if (pageId === "homePage") {
        loadFeed();
        loadStories();
    }

    if (pageId === "profilePage") {
        loadProfile();
    }

    if (pageId === "notificationsPage") {
        loadNotifications();
    }

    if (pageId === "chatPage") {
        loadChatList();
    }
}

// ======================================
// CREATE POST
// ======================================

function createPost() {
    const file = $("postImage").files[0];
    const caption = $("postCaption").value.trim();

    if (!file) {
        alert("Please select a photo.");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Demo में 2 MB तक की photo चुनें।");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        const post = {
            id: Date.now().toString(),
            userId: currentUser.id,
            username: currentUser.username,
            name: currentUser.name,
            image: reader.result,
            caption,
            likes: [],
            comments: [],
            date: new Date().toISOString()
        };

        posts.unshift(post);
        saveData("avlokPosts", posts);

        $("postImage").value = "";
        $("postCaption").value = "";

        alert("Your post has been shared!");
        showPage("homePage");
    };

    reader.readAsDataURL(file);
}

// ======================================
// LOAD FEED
// ======================================

function loadFeed() {
    posts = getData("avlokPosts");
    const feed = $("feed");

    if (!feed) return;

    if (!posts.length) {
        feed.innerHTML = `
            <div class="empty-state">
                <h3>No posts yet!</h3>
                <p>Share your first post with AVLOK.</p>
            </div>
        `;
        return;
    }

    feed.innerHTML = "";

    posts.forEach(post => {
        post.likes = Array.isArray(post.likes) ? post.likes : [];
        post.comments = Array.isArray(post.comments) ? post.comments : [];

        const liked = post.likes.includes(currentUser.id);

        const card = document.createElement("article");
        card.className = "post-card";

        const header = document.createElement("div");
        header.className = "post-header";

        const avatar = document.createElement("div");
        avatar.className = "post-avatar";
        avatar.textContent = (post.name || post.username || "A")[0].toUpperCase();

        const identity = document.createElement("div");
        const name = document.createElement("h4");
        name.textContent = post.name || post.username;

        const username = document.createElement("small");
        username.textContent = "@" + (post.username || "user");

        identity.append(name, username);
        header.append(avatar, identity);

        const image = document.createElement("img");
        image.className = "post-image";
        image.src = post.image;
        image.alt = "Post image";

        const caption = document.createElement("p");
        caption.className = "post-caption";
        caption.textContent = post.caption || "";

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const likeButton = document.createElement("button");
        likeButton.className = liked ? "liked" : "";
        likeButton.textContent = liked ? "♥" : "♡";
        likeButton.onclick = () => toggleLike(post.id);

        const likeCount = document.createElement("span");
        likeCount.textContent = post.likes.length + " Likes";

        const commentButton = document.createElement("button");
        commentButton.textContent = "♧";
        commentButton.onclick = () => addComment(post.id);

        const commentCount = document.createElement("span");
        commentCount.textContent = post.comments.length + " Comments";

        actions.append(
            likeButton,
            likeCount,
            commentButton,
            commentCount
        );

        card.append(header, image, caption, actions);

        post.comments.slice(-3).forEach(comment => {
            const line = document.createElement("p");
            line.className = "post-caption";
            line.textContent = comment.username + ": " + comment.text;
            card.appendChild(line);
        });

        feed.appendChild(card);
    });

    saveData("avlokPosts", posts);
}

// ======================================
// LIKE AND COMMENT
// ======================================

function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    post.likes = Array.isArray(post.likes) ? post.likes : [];

    if (post.likes.includes(currentUser.id)) {
        post.likes = post.likes.filter(id => id !== currentUser.id);
    } else {
        post.likes.push(currentUser.id);
    }

    saveData("avlokPosts", posts);
    loadFeed();
}

function addComment(postId) {
    const text = prompt("Write your comment:");

    if (!text || !text.trim()) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    post.comments = Array.isArray(post.comments) ? post.comments : [];

    post.comments.push({
        username: currentUser.username,
        text: text.trim()
    });

    saveData("avlokPosts", posts);
    loadFeed();
}

// ======================================
// STORIES
// ======================================

function createStory() {
    const file = $("storyImage").files[0];

    if (!file) {
        alert("Please select a photo.");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Demo में 2 MB तक की photo चुनें।");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        stories = getData("avlokStories");

        stories.push({
            id: Date.now().toString(),
            userId: currentUser.id,
            username: currentUser.username,
            image: reader.result,
            createdAt: Date.now()
        });

        saveData("avlokStories", stories);

        $("storyImage").value = "";

        alert("Story uploaded!");
        showPage("homePage");
    };

    reader.readAsDataURL(file);
}

function loadStories() {
    stories = getData("avlokStories");

    const storyList = $("storyList");
    if (!storyList) return;

    const day = 24 * 60 * 60 * 1000;

    stories = stories.filter(
        story => Date.now() - story.createdAt < day
    );

    saveData("avlokStories", stories);

    storyList.innerHTML = "";

    const add = document.createElement("div");
    add.className = "story-item";
    add.innerHTML = `
        <div class="story-circle story-add">+</div>
        <span>Your Story</span>
    `;
    add.onclick = () => showPage("createStoryPage");
    storyList.appendChild(add);

    stories.forEach(story => {
        const item = document.createElement("div");
        item.className = "story-item";

        const circle = document.createElement("div");
        circle.className = "story-circle";

        const img = document.createElement("img");
        img.src = story.image;
        img.alt = "Story";

        circle.appendChild(img);

        const label = document.createElement("span");
        label.textContent = story.username;

        item.append(circle, label);

        item.onclick = () => {
            const viewer = window.open("", "_blank");

            if (viewer) {
                const image = viewer.document.createElement("img");
                image.src = story.image;
                image.style.cssText =
                    "width:100%;height:100%;object-fit:contain;background:#151020";

                viewer.document.body.style.cssText =
                    "margin:0;background:#151020;display:grid;place-items:center";

                viewer.document.body.appendChild(image);
            }
        };

        storyList.appendChild(item);
    });
}

// ======================================
// SEARCH USERS
// ======================================

function searchUsers() {
    const query = $("searchInput").value.trim().toLowerCase();
    const result = $("searchResults");

    result.innerHTML = "";

    if (!query) return;

    users = getData("avlokUsers");

    const found = users.filter(user =>
        user.username.includes(query) ||
        user.name.toLowerCase().includes(query)
    );

    if (!found.length) {
        result.textContent = "No users found.";
        return;
    }

    found.forEach(user => {
        const item = document.createElement("div");
        item.className = "user-result";

        const avatar = document.createElement("div");
        avatar.className = "post-avatar";
        avatar.textContent = user.name[0].toUpperCase();

        const details = document.createElement("div");

        const name = document.createElement("b");
        name.textContent = user.name;

        const username = document.createElement("small");
        username.textContent = "@" + user.username;

        details.append(name, document.createElement("br"), username);
        item.append(avatar, details);
        result.appendChild(item);
    });
}

// ======================================
// PROFILE
// ======================================

function loadProfile() {
    if (!currentUser) return;

    $("profileName").textContent = currentUser.name;
    $("profileUsername").textContent = "@" + currentUser.username;

    posts = getData("avlokPosts");

    const myPosts = posts.filter(
        post => post.userId === currentUser.id
    );

    $("postCount").textContent = myPosts.length;
    $("followerCount").textContent =
        (currentUser.followers || []).length;
    $("followingCount").textContent =
        (currentUser.following || []).length;

    const container = $("myPosts");
    container.innerHTML = "";

    myPosts.forEach(post => {
        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "My post";
        image.style.cssText =
            "width:32%;height:120px;object-fit:cover;margin:2px;border-radius:8px";

        container.appendChild(image);
    });
}

function saveProfile() {
    const name = $("editName").value.trim();
    const bio = $("editBio").value.trim();

    if (!name) {
        alert("Name cannot be empty.");
        return;
    }

    users = getData("avlokUsers");

    const index = users.findIndex(u => u.id === currentUser.id);

    if (index === -1) return;

    users[index].name = name;
    users[index].bio = bio;

    currentUser = users[index];

    saveData("avlokUsers", users);
    saveData("avlokCurrentUser", currentUser);

    alert("Profile updated!");
    loadProfile();
    showPage("profilePage");
}

// ======================================
// NOTIFICATIONS AND CHAT
// ======================================

function loadNotifications() {
    const list = $("notificationList");
    if (!list) return;

    list.innerHTML = "";

    notifications = getData("avlokNotifications");

    const mine = notifications.filter(
        item => item.userId === currentUser.id
    );

    if (!mine.length) {
        list.textContent = "No notifications yet.";
        return;
    }

    mine.forEach(item => {
        const div = document.createElement("div");
        div.className = "notification-item";
        div.textContent = item.message;
        list.appendChild(div);
    });
}

function loadChatList() {
    const list = $("chatList");
    if (!list) return;

    list.innerHTML = "";

    const message = document.createElement("p");
    message.textContent =
        "Online chat will be available after connecting the secure backend.";

    list.appendChild(message);
}

// ======================================
// THEMES
// ======================================

function changeTheme(theme) {
    localStorage.setItem("avlokTheme", theme);
    applySavedTheme();
}

function applySavedTheme() {
    const theme = localStorage.getItem("avlokTheme") || "light";

    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );

    if ($("themeSelect")) {
        $("themeSelect").value = theme;
    }
}

// ======================================
// START APP
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const search = $("searchInput");

    if (search) {
        search.addEventListener("input", searchUsers);
    }

    currentUser = getData("avlokCurrentUser", null);

    if (currentUser) {
        users = getData("avlokUsers");
        const savedUser = users.find(u => u.id === currentUser.id);

        if (savedUser) {
            currentUser = savedUser;
            saveData("avlokCurrentUser", currentUser);
            openApp();
        } else {
            currentUser = null;
            $("authPage").style.display = "flex";
            $("mainApp").style.display = "none";
        }
    } else {
        $("authPage").style.display = "flex";
        $("mainApp").style.display = "none";
    }
});
