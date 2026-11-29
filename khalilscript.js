// --- State Management & Seed Data ---
const ADMIN_SECRET = "ADMIN123";

let users = JSON.parse(localStorage.getItem("cf_users")) || [
{ name: "Default Admin", email: "admin@campus.edu", password: "123", role: "admin" },
{ name: "John Student", email: "student@campus.edu", password: "123", role: "student" }
];

let currentUser = JSON.parse(localStorage.getItem("cf_currentUser")) || null;

let items = JSON.parse(localStorage.getItem("cf_items")) || [
{
id: 1,
type: "Lost",
category: "ID Card",
title: "Student ID Card - Engineering Dept",
location: "Science Lecture Theater",
desc: "Blue lanyard attached. Name: Ibrahim Musa. Please call 0801-234-5678.",
reporter: "John Student",
date: "2026-11-28",
status: "Active"
},
{
id: 2,
type: "Found",
category: "Keys",
title: "Bunch of 3 Hostel Keys with Red Tag",
location: "Main Cafeteria Entrance",
desc: "Handed over to security desk or contact me at student@campus.edu.",
reporter: "Default Admin",
date: "2026-11-29",
status: "Active"
},
{
id: 3,
type: "Lost",
category: "Phone",
title: "Black Samsung Galaxy A54",
location: "University Library 1st Floor",
desc: "Cracked screen protector, black matte case. Reward offered.",
reporter: "John Student",
date: "2026-11-29",
status: "Active"
}
];

let authMode = "signin"; // 'signin' or 'signup'

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
updateUIForUser();
renderItems();
});

function saveData() {
localStorage.setItem("cf_users", JSON.stringify(users));
localStorage.setItem("cf_items", JSON.stringify(items));
localStorage.setItem("cf_currentUser", JSON.stringify(currentUser));
}

// --- Authentication Logic ---
function showAuthModal(mode) {
switchAuthTab(mode);
document.getElementById("auth-modal").classList.remove("hidden");
}

function closeAuthModal() {
document.getElementById("auth-modal").classList.add("hidden");
document.getElementById("auth-error").textContent = "";
document.getElementById("auth-form").reset();
}

function switchAuthTab(mode) {
authMode = mode;
document.getElementById("auth-error").textContent = "";

const isSignup = mode === "signup";
document.getElementById("tab-signin").classList.toggle("active", !isSignup);
document.getElementById("tab-signup").classList.toggle("active", isSignup);
document.getElementById("auth-title").textContent = isSignup ? "Create an Account" : "Welcome Back";
document.getElementById("auth-submit-btn").textContent = isSignup ? "Sign Up" : "Sign In";
document.getElementById("name-group").classList.toggle("hidden", !isSignup);
document.getElementById("auth-name").required = isSignup;

toggleAdminCodeField();
}

function toggleAdminCodeField() {
const role = document.getElementById("role-select").value;

// Show Admin Secret Key ONLY when signing up as Admin
const showAdminCode = authMode === "signup" && role === "admin";
document.getElementById("admin-code-group").classList.toggle("hidden", !showAdminCode);
document.getElementById("admin-code").required = showAdminCode;

// Show Student ID ONLY when signing up as Student (hides for Admin)
const showStudentId = authMode === "signup" && role === "student";
document.getElementById("student-id-group").classList.toggle("hidden", !showStudentId);
document.getElementById("auth-student-id").required = showStudentId;
}

function handleAuthSubmit(e) {
e.preventDefault();
const role = document.getElementById("role-select").value;
const email = document.getElementById("auth-email").value.trim().toLowerCase();
const password = document.getElementById("auth-password").value;
const errorEl = document.getElementById("auth-error");

if (authMode === "signup") {
const name = document.getElementById("auth-name").value.trim();
const adminCode = document.getElementById("admin-code").value;

if (role === "admin" && adminCode !== ADMIN_SECRET) {
errorEl.textContent = "Invalid Admin Secret Key.";
return;
}

if (users.some(u => u.email === email && u.role === role)) {
errorEl.textContent = "An account with this email and role already exists.";
return;
}

const newUser = { name, email, password, role };
users.push(newUser);
currentUser = newUser;
} else {
const matchedUser = users.find(
u => u.email === email && u.password === password && u.role === role
);
if (!matchedUser) {
errorEl.textContent = "Invalid credentials or wrong account role selected.";
return;
}
currentUser = matchedUser;
}

saveData();
closeAuthModal();
updateUIForUser();
renderItems();
}

function logout() {
currentUser = null;
saveData();
updateUIForUser();
renderItems();
}

function updateUIForUser() {
const navActions = document.getElementById("nav-actions");
const userMenu = document.getElementById("user-menu");
const reportBtn = document.getElementById("report-btn");
const adminStats = document.getElementById("admin-stats");

if (currentUser) {
navActions.classList.add("hidden");
userMenu.classList.remove("hidden");
reportBtn.classList.remove("hidden");

const roleLabel = currentUser.role === "admin" ? "Admin" : "Student";
document.getElementById("user-greeting").textContent = `${currentUser.name} (${roleLabel})`;

if (currentUser.role === "admin") {
adminStats.classList.remove("hidden");
} else {
adminStats.classList.add("hidden");
}
} else {
navActions.classList.remove("hidden");
userMenu.classList.add("hidden");
reportBtn.classList.add("hidden");
adminStats.classList.add("hidden");
}
}

// --- Item Reporting & Management ---
function toggleReportModal(show) {
if (!currentUser) {
showAuthModal("signin");
return;
}
document.getElementById("report-modal").classList.toggle("hidden", !show);
}

function handleReportSubmit(e) {
e.preventDefault();
const newItem = {
id: Date.now(),
type: document.getElementById("item-type").value,
category: document.getElementById("item-category").value,
title: document.getElementById("item-title").value.trim(),
location: document.getElementById("item-location").value.trim(),
desc: document.getElementById("item-desc").value.trim(),
reporter: currentUser.name,
date: new Date().toISOString().split("T")[0],
status: "Active"
};

items.unshift(newItem);
saveData();
document.getElementById("report-form").reset();
toggleReportModal(false);
renderItems();
}

function markResolved(id) {
const item = items.find(i => i.id === id);
if (item) {
item.status = item.status === "Active" ? "Resolved" : "Active";
saveData();
renderItems();
}
}

function deleteItem(id) {
if (confirm("Are you sure you want to permanently remove this post?")) {
items = items.filter(i => i.id !== id);
saveData();
renderItems();
}
}

// --- Rendering ---
function renderItems() {
const grid = document.getElementById("items-grid");
const searchQuery = document.getElementById("search-input").value.toLowerCase();
const catFilter = document.getElementById("category-filter").value;
const typeFilter = document.getElementById("type-filter").value;

// Update Admin Stats
document.getElementById("stat-total").textContent = items.length;
document.getElementById("stat-active").textContent = items.filter(i => i.status === "Active").length;
document.getElementById("stat-resolved").textContent = items.filter(i => i.status === "Resolved").length;

const filtered = items.filter(item => {
const matchesSearch =
item.title.toLowerCase().includes(searchQuery) ||
item.location.toLowerCase().includes(searchQuery) ||
item.desc.toLowerCase().includes(searchQuery);
const matchesCat = catFilter === "All" || item.category === catFilter;
const matchesType = typeFilter === "All" || item.type === typeFilter;
return matchesSearch && matchesCat && matchesType;
});

if (filtered.length === 0) {
grid.innerHTML = `<p style="color: var(--muted); grid-column: 1/-1; text-align: center; padding: 2rem;">No matching items found.</p>`;
return;
}

const isAdmin = currentUser && currentUser.role === "admin";

grid.innerHTML = filtered.map(item => {
const statusBadge = item.status === "Resolved"
? `<span class="badge badge-resolved">Resolved / Claimed</span>`
: `<span class="badge ${item.type === "Lost" ? "badge-lost" : "badge-found"}">${item.type}</span>`;

const adminControls = isAdmin ? `
<div class="admin-controls">
<button class="btn btn-success btn-sm" onclick="markResolved(${item.id})">
${item.status === "Active" ? "Mark Claimed" : "Reopen"}
</button>
<button class="btn btn-danger btn-sm" onclick="deleteItem(${item.id})">Delete</button>
</div>
` : "";

return `
<div class="item-card">
<div>
<div class="card-badges">
${statusBadge}
<span class="badge badge-cat">${item.category}</span>
</div>
<h3>${item.title}</h3>
<div class="item-meta">📍 ${item.location} • 📅 ${item.date}</div>
<p class="item-desc">${item.desc}</p>
</div>
<div>
<div class="card-footer">
<span>Posted by: ${item.reporter}</span>
</div>
${adminControls}
</div>
</div>
`;
}).join("");
}