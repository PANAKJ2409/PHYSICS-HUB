
// ==========================================
// PHYSICS HUB - ADMIN DASHBOARD
// Firebase + Google Drive
// ==========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";

import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const COLLECTION_NAME = "materials";

// ==========================================
// HTML ELEMENTS
// ==========================================

const loginToggle = document.getElementById("admin-login-toggle");
const loginDropdown = document.getElementById("admin-login-dropdown");
const loginForm = document.getElementById("professor-login-form");

const emailInput = document.getElementById("professor-email");
const passwordInput = document.getElementById("professor-password");

const loginButton = document.getElementById("professor-login-btn");
const logoutButton = document.getElementById("professor-logout-btn");

const loginMessage = document.getElementById("login-message");
const authStatus = document.getElementById("auth-status");

const welcomeLoginBtn = document.getElementById("welcome-login-btn");
const welcomeScreen = document.getElementById("welcome-screen");

const uploadForm = document.getElementById("upload-form");
const materialsList = document.getElementById("materials-list");
const uploadMessage = document.getElementById("upload-message");

const unitSelect = document.getElementById("unit");
const titleInput = document.getElementById("material-title");
const typeSelect = document.getElementById("material-type");
const driveLinkInput = document.getElementById("drive-link");

const dashboardSections = [
    document.getElementById("dashboard"),
    document.getElementById("upload"),
    document.getElementById("materials")
];

let materials = [];
let unsubscribeMaterials = null;


// ==========================================
// 1. DASHBOARD ACCESS
// ==========================================

function setDashboardAccess(isLoggedIn) {

    document.body.classList.toggle("admin-locked", !isLoggedIn);

    dashboardSections.forEach(section => {
        if (section) {
            section.hidden = !isLoggedIn;
        }
    });

    if (loginForm) {
        loginForm.hidden = isLoggedIn;
    }

    if (logoutButton) {
        logoutButton.hidden = !isLoggedIn;
    }

    if (authStatus) {
        authStatus.textContent = isLoggedIn
            ? "Professor account connected."
            : "Sign in to manage Physics Hub.";
    }

    if (loginToggle) {
        loginToggle.textContent = isLoggedIn ? "P" : "A";
    }

    if (welcomeScreen) {
        welcomeScreen.hidden = isLoggedIn;
    }
}


// ==========================================
// 2. LOGIN DROPDOWN
// ==========================================

if (loginToggle && loginDropdown) {

    loginToggle.addEventListener("click", function(event) {

        event.stopPropagation();
        loginDropdown.hidden = !loginDropdown.hidden;

    });

    loginDropdown.addEventListener("click", function(event) {
        event.stopPropagation();
    });

    document.addEventListener("click", function(event) {

        if (
            !event.target.closest("#admin-login-dropdown") &&
            !event.target.closest("#admin-login-toggle") &&
            !event.target.closest("#welcome-login-btn")
        ) {
            loginDropdown.hidden = true;
        }

    });

}

if (welcomeLoginBtn && loginDropdown) {

    welcomeLoginBtn.addEventListener("click", function(event) {

        event.stopPropagation();
        loginDropdown.hidden = false;

        if (emailInput) {
            emailInput.focus();
        }

    });

}


// ==========================================
// 3. PROFESSOR LOGIN
// ==========================================

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        loginMessage.textContent = "Signing in...";
        loginMessage.style.color = "#2563eb";

        loginButton.disabled = true;

        try {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "green";

            loginForm.reset();
            loginDropdown.hidden = true;

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.textContent =
                "Login failed. Check your email and password.";

            loginMessage.style.color = "red";

        } finally {

            loginButton.disabled = false;

        }

    });

}


// ==========================================
// 4. PROFESSOR LOGOUT
// ==========================================

if (logoutButton) {

    logoutButton.addEventListener("click", async function() {

        try {

            await signOut(auth);

            loginMessage.textContent = "Logged out successfully.";
            loginMessage.style.color = "green";

        } catch (error) {

            console.error("Logout error:", error);

            loginMessage.textContent = "Logout failed.";

        }

    });

}


// ==========================================
// 5. MESSAGE HELPER
// ==========================================

function showMessage(message, color = "red") {

    if (!uploadMessage) return;

    uploadMessage.textContent = message;
    uploadMessage.style.color = color;

}


// ==========================================
// 6. GOOGLE DRIVE LINK VALIDATION
// ==========================================

function isValidDriveLink(value) {

    try {

        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            (
                url.hostname === "drive.google.com" ||
                url.hostname === "docs.google.com"
            )
        );

    } catch (error) {

        return false;

    }

}


// ==========================================
// 7. DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {

    const total = document.getElementById("total-materials");
    const notes = document.getElementById("total-notes");
    const assignments = document.getElementById("total-assignments");
    const papers = document.getElementById("total-papers");
    const count = document.getElementById("material-count");

    if (total) {
        total.textContent = materials.length;
    }

    if (notes) {
        notes.textContent =
            materials.filter(item => item.type === "Notes").length;
    }

    if (assignments) {
        assignments.textContent =
            materials.filter(item => item.type === "Assignment").length;
    }

    if (papers) {
        papers.textContent =
            materials.filter(item => item.type === "Previous Paper").length;
    }

    if (count) {
        count.textContent = `${materials.length} materials`;
    }

}


// ==========================================
// 8. DISPLAY MATERIALS
// ==========================================

function displayMaterials() {

    if (!materialsList) return;

    materialsList.innerHTML = "";

    if (materials.length === 0) {

        materialsList.innerHTML =
            '<tr><td colspan="5" class="empty-message">No materials added yet.</td></tr>';

        updateStatistics();
        return;

    }

    materials.forEach(item => {

        const row = document.createElement("tr");

        [
            item.title,
            item.unit,
            item.type,
            item.fileName
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value || "—";
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteMaterial(item.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        materialsList.appendChild(row);

    });

    updateStatistics();

}


// ==========================================
// 9. UPLOAD MATERIAL
// ==========================================

if (uploadForm) {

    uploadForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const title = titleInput.value.trim();
        const type = typeSelect.value;
        const unit = unitSelect.value;
        const driveLink = driveLinkInput.value.trim();

        if (!title) {
            showMessage("Please enter a material title.");
            return;
        }

        if (!type) {
            showMessage("Please select a material type.");
            return;
        }

        if (!unit) {
            showMessage("Please select a unit.");
            return;
        }

        if (!isValidDriveLink(driveLink)) {
            showMessage("Please enter a valid Google Drive PDF link.");
            return;
        }

        if (!auth.currentUser) {
            showMessage("Please log in again.");
            return;
        }

        const newMaterial = {

            title: title,
            type: type,
            unit: unit,

            fileName: "Google Drive PDF",
            driveLink: driveLink,

            uploadedAt: serverTimestamp()

        };

        const submitButton = uploadForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Saving...";
            }

            await addDoc(
                collection(db, COLLECTION_NAME),
                newMaterial
            );

            uploadForm.reset();

            showMessage(
                "Material added successfully!",
                "green"
            );

        } catch (error) {

            console.error("Upload error:", error);

            showMessage(
                "Could not save material. Check Firebase permissions."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "+ Add Material";
            }

        }

    });

}


// ==========================================
// 10. DELETE MATERIAL
// ==========================================

async function deleteMaterial(id) {

    if (!confirm("Are you sure you want to delete this material?")) {
        return;
    }

    if (!auth.currentUser) {
        showMessage("Please log in again.");
        return;
    }

    try {

        await deleteDoc(
            doc(db, COLLECTION_NAME, id)
        );

        showMessage("Material deleted successfully!", "green");

    } catch (error) {

        console.error("Delete error:", error);

        showMessage(
            "Could not delete material. Check Firebase permissions."
        );

    }

}


// ==========================================
// 11. FIRESTORE REAL-TIME LISTENER
// ==========================================

function startMaterialsListener() {

    if (unsubscribeMaterials) {
        unsubscribeMaterials();
    }

    unsubscribeMaterials = onSnapshot(

        collection(db, COLLECTION_NAME),

        function(snapshot) {

            materials = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            materials.sort((a, b) => {

                const timeA = a.uploadedAt?.toMillis?.() || 0;
                const timeB = b.uploadedAt?.toMillis?.() || 0;

                return timeB - timeA;

            });

            displayMaterials();

        },

        function(error) {

            console.error("Firestore error:", error);

            showMessage(
                "Could not load materials. Check Firebase permissions."
            );

        }

    );

}


// ==========================================
// 12. FIREBASE AUTHENTICATION
// ==========================================

setDashboardAccess(false);

onAuthStateChanged(auth, function(user) {

    if (user) {

        console.log("Professor authenticated:", user.email);

        setDashboardAccess(true);

        startMaterialsListener();

        showMessage("Connected to Firebase.", "green");

    } else {

        console.log("No professor logged in.");

        setDashboardAccess(false);

        if (unsubscribeMaterials) {
            unsubscribeMaterials();
            unsubscribeMaterials = null;
        }

        materials = [];

        displayMaterials();

    }

});

console.log("Physics Hub Admin Dashboard initialized!");
