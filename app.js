// 1. GLOBAL VARIABLES & STATE
let listings = JSON.parse(localStorage.getItem("listings") || "[]");
let uploadedCropPhoto = "";

// 2. SECURITY CHECK & INITIALIZATION
// This check runs before anything else to ensure the user is logged in
if (localStorage.getItem("isLoggedIn") !== "true") {
    // *** IMPORTANT: Change 'login.html' if your login file has a different name (e.g., 'index.html') ***
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Load user data
    loadUserData();
    // Load all lists
    loadDashboardListings();
    loadExpertLists();
    loadMarketplaceListings();
}

// ------------------------------------
// 3. NAVIGATION & VIEW FUNCTIONS
// ------------------------------------

function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    // Show target page
    const target = document.getElementById(pageName);
    if (target) target.style.display = 'block';

    // Update Navbar Active State
    document.querySelectorAll('.nav-item').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.page === pageName) li.classList.add('active');
    });

    // Close menu if open
    document.getElementById("profileMenu").style.display = "none";
}

// Inside the app.js file, within the loadUserData function

function loadUserData() {
    const name = localStorage.getItem('userName') || 'Rushan';
    const role = localStorage.getItem('userRole') || 'Farmer';
    const dp = localStorage.getItem('userDP') || 'default-profile.png';
    // ⭐ NEW LINE: Retrieve the stored sign-up date
    const joinDate = localStorage.getItem('signUpDate') || 'N/A';

    // ... update existing UI elements ...
    document.querySelector('.profile-name').innerText = name;
    document.querySelector('.profile-role').innerText = role;
    document.getElementById('profileImage').src = dp;

    document.getElementById('menuName').innerText = name;
    document.getElementById('menuRole').innerText = role;

    document.getElementById('welcomeText').innerText = `Welcome Back, ${name}!`; // Example of displaying it

    // ... rest of loadUserData function ...
}

// ------------------------------------
// 4. LISTING MANAGEMENT FUNCTIONS
// ------------------------------------

function saveListing() {
    const name = document.getElementById("cropName").value;
    const qty = document.getElementById("cropQty").value;
    const price = document.getElementById("cropPrice").value;
    const loc = document.getElementById("cropLocation").value;
    const cat = document.getElementById("cropCategory").value;
    const desc = document.getElementById("cropDesc").value;

    if (!name || !qty || !price || !loc || cat === "Select Category") {
        alert("Please fill in all required fields and select a category.");
        return;
    }

    const newCrop = {
        id: Date.now(),
        name: name,
        qty: qty,
        location: loc,
        price: price,
        category: cat,
        description: desc,
        // Use uploaded photo or a placeholder
        photo: uploadedCropPhoto || "https://images.unsplash.com/photo-1560493676-04071c5f467b?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        status: "pending"
    };

    listings.push(newCrop);
    localStorage.setItem("listings", JSON.stringify(listings));

    alert("Listing Submitted! It is sent for Expert Verification.");

    // Reset Form & UI
    document.getElementById("cropName").value = "";
    document.getElementById("cropQty").value = "";
    document.getElementById("cropPrice").value = "";
    document.getElementById("cropLocation").value = "";
    document.getElementById("cropDesc").value = "";
    document.getElementById("cropCategory").selectedIndex = 0;
    document.getElementById("previewImage").style.display = "none";
    document.getElementById("cropPhoto").value = ""; // Clear file input
    uploadedCropPhoto = "";

    // Refresh Views
    loadDashboardListings();
    loadExpertLists();
    showPage('dashboard');
}

function updateStatus(id, newStatus) {
    listings = listings.map(item => {
        // Use +id to ensure numerical comparison
        if (+item.id === +id) item.status = newStatus;
        return item;
    });
    localStorage.setItem("listings", JSON.stringify(listings));

    // Refresh ALL lists
    loadExpertLists();
    loadDashboardListings();
    loadMarketplaceListings();
}

// ------------------------------------
// 5. GLOBAL HANDLER FUNCTIONS (for HTML onclick)
// ------------------------------------

/**
 * Global function for deleting a listing, callable from HTML.
 */
function deleteListing(id) {
    if (!confirm("Are you sure you want to remove this listing? This action cannot be undone.")) {
        return;
    }

    // Filter out the item with the matching ID
    listings = listings.filter(item => item.id !== +id);

    // Update LocalStorage
    localStorage.setItem("listings", JSON.stringify(listings));

    // Refresh all views
    loadDashboardListings();
    loadExpertLists();
    loadMarketplaceListings();
    alert("Listing removed successfully!");
}

/**
 * Global function for logging out, callable from HTML.
 */
function logout() {
    // Clear user state
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userDP");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");

    // Redirect to the login page
    window.location.href = 'login.html'; // Ensure this matches your login file name
}

// ------------------------------------
// 6. RENDER FUNCTIONS (Display Data)
// ------------------------------------

// A. Dashboard List
function loadDashboardListings() {
    const grid = document.getElementById("dashboardListings");
    grid.innerHTML = "";

    // Show last 4 items, sorted descending
    const myItems = listings.slice().reverse().slice(0, 4);

    if (myItems.length === 0) {
        grid.innerHTML = "<p>No listings found. Start by adding one!</p>";
        return;
    }

    myItems.forEach(item => {
        let badge = "";
        if (item.status === 'verified') badge = '<span style="color:green; font-weight:bold;">✔ Verified</span>';
        else if (item.status === 'rejected') badge = '<span style="color:red; font-weight:bold;">❌ Rejected</span>';
        else badge = '<span style="color:orange; font-weight:bold;">⏳ Pending</span>';

        grid.innerHTML += `
            <div class="listing-card">
                <img src="${item.photo}">
                <div style="padding:12px;">
                    <b>${item.name}</b> (${item.qty}kg)<br>
                    ${badge}
                    <button 
                        style="background:#b30d0d; color:white; border:none; padding:5px 10px; border-radius:5px; margin-top:10px; cursor:pointer;" 
                        onclick="deleteListing(${item.id})">
                        🗑 Remove
                    </button>
                </div>
            </div>
        `;
    });
}

// B. Expert Verification Lists
function loadExpertLists() {
    const pendingGrid = document.getElementById("pendingList");
    const historyGrid = document.getElementById("verifiedList");

    pendingGrid.innerHTML = "";
    historyGrid.innerHTML = "";

    let pendingCount = 0;

    listings.forEach(item => {
        if (item.status === "pending") {
            pendingCount++;
            pendingGrid.innerHTML += `
                <div class="listing-card">
                    <img src="${item.photo}">
                    <div>
                        <b>${item.name}</b> - ${item.qty}kg<br>
                        <small>📍 ${item.location}</small><br><br>
                        <div style="display:flex; gap:10px;">
                            <button style="background:#24d657" onclick="updateStatus(${item.id}, 'verified')">Approve</button>
                            <button style="background:#b30d0d" onclick="updateStatus(${item.id}, 'rejected')">Reject</button>
                        </div>
                    </div>
                </div>
            `;
        } else {
            let badge = item.status === 'verified' ? "✔ Verified" : "❌ Rejected";
            historyGrid.innerHTML += `
                <div class="listing-card">
                    <img src="${item.photo}">
                    <div><b>${item.name}</b> - ${badge}</div>
                </div>
            `;
        }
    });

    document.getElementById("pendingCount").innerText = pendingCount + " Listings";
}

// C. Marketplace List (Only Verified Items)
function loadMarketplaceListings() {
    const marketGrid = document.getElementById("marketListings");
    marketGrid.innerHTML = "";

    const verifiedItems = listings.filter(item => item.status === "verified");
    document.getElementById("totalVerifiedCount").innerText = verifiedItems.length;

    if (verifiedItems.length === 0) {
        marketGrid.innerHTML = "<p style='width:100%; text-align:center'>No verified crops available yet.</p>";
        return;
    }

    verifiedItems.forEach(item => {
        marketGrid.innerHTML += `
            <div class="listing-card marketplace-listing">
                <img src="${item.photo}">
                <div>
                    <div class="verified-badge">🛡 Verified Quality</div>
                    <h3>${item.name}</h3>
                    <p>📦 Qty: ${item.qty} KG</p>
                    <p>📍 Loc: ${item.location}</p>
                    <p style="font-size:18px; color:#0c6f27; font-weight:bold;">₹${item.price}/kg</p>
                    <button class="market-btn" onclick="alert('Contact info sent for ${item.name}!')">Contact Farmer</button>
                </div>
            </div>
        `;
    });
}

// ------------------------------------
// 7. EVENT LISTENERS
// ------------------------------------

function setupEventListeners() {

    // Navbar Clicks
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => showPage(item.dataset.page));
    });

    // Profile Menu Toggles
    document.getElementById('profileAreaBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = document.getElementById("profileMenu");
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });
    document.addEventListener('click', (e) => {
        const menu = document.getElementById("profileMenu");
        const profileBtn = document.getElementById("profileAreaBtn");
        if (menu.style.display === 'block' && !menu.contains(e.target) && !profileBtn.contains(e.target)) {
            menu.style.display = 'none';
        }
    });

    // Quick Actions
    document.getElementById('quickAddBtn').addEventListener('click', () => showPage('addListing'));
    document.getElementById('submitListingBtn').addEventListener('click', saveListing);

    // Profile Photo Management
    document.getElementById('changeDpBtn').addEventListener('click', () => {
        document.getElementById('uploadDP').click();
    });
    document.getElementById("uploadDP").addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newImageSrc = e.target.result;
                document.getElementById("profileImage").src = newImageSrc;
                localStorage.setItem("userDP", newImageSrc);
                alert("Profile photo updated successfully!");
            };
            reader.readAsDataURL(file);
        }
    });

    // Listing Photo Preview (Add Listing Page)
    document.getElementById("cropPhoto").addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                uploadedCropPhoto = e.target.result;
                document.getElementById("previewImage").src = uploadedCropPhoto;
                document.getElementById("previewImage").style.display = "block";
            };
            reader.readAsDataURL(file);
        }
    });

    // My Profile Actions
    document.getElementById('myProfileBtn').addEventListener('click', () => {
        showPage('myProfile');
        document.getElementById('editName').value = localStorage.getItem('userName') || 'Rushan';
        document.getElementById('editRole').value = localStorage.getItem('userRole') || 'Farmer';
    });

    document.getElementById('saveProfileBtn').addEventListener('click', () => {
        const name = document.getElementById('editName').value;
        const role = document.getElementById('editRole').value;

        // Save the new data to LocalStorage
        localStorage.setItem('userName', name);
        localStorage.setItem('userRole', role);

        // Refresh the profile elements across the site
        loadUserData();

        alert("Profile Saved!");
        showPage('dashboard');
    });
}
function logout() {
    // Clear necessary user data from local storage
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userDP");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");

    // Redirect to the login page (assumed to be 'index.html' from your previous code)
    window.location.href = 'index.html';
}