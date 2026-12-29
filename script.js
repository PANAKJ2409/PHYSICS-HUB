
// ===================================
// FIREBASE IMPORTS
// ===================================

import { db } from "./firebase.js";

import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";


// ===================================
// PHYSICS HUB - NAVIGATION SYSTEM
// ===================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page-section");
const pageHeading = document.getElementById("page-heading");

function showPage(pageId) {

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage || !selectedPage.classList.contains("page-section")) {
        return;
    }

    pages.forEach(function(page) {
        page.hidden = true;
    });

    selectedPage.hidden = false;

    navLinks.forEach(function(link) {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        '.nav-link[data-page="' + pageId + '"]'
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    if (pageHeading) {
        pageHeading.textContent = activeLink
            ? activeLink.textContent.trim().replace(/^[^\w]+/, "")
            : "Student Dashboard";
    }

    if (window.location.hash !== "#" + pageId) {
        history.pushState(null, "", "#" + pageId);
    }

    window.scrollTo(0, 0);
}


// Sidebar navigation

navLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        // Allow Professor Portal to open admin.html
        if (link.getAttribute("href") === "admin.html") {
            return;
        }

        event.preventDefault();

        showPage(link.dataset.page);

    });

});



// Resource card navigation

const resourceButtons = document.querySelectorAll("[data-target]");

resourceButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        showPage(button.dataset.target);

    });

});


// Explore Resources button

const exploreButton = document.getElementById("explore-btn");

if (exploreButton) {

    exploreButton.addEventListener("click", function() {

        const resources = document.getElementById("resources");

        if (resources) {
            resources.scrollIntoView({
                behavior: "smooth"
            });
        }

    });

}


// Browser back and forward

window.addEventListener("popstate", function() {

    const pageId = window.location.hash.substring(1) || "dashboard";

    showPage(pageId);

});


// Open correct page on website load

const initialPage = window.location.hash.substring(1) || "dashboard";

showPage(initialPage);

console.log("Physics Hub navigation loaded!");


// ===================================
// STUDENT PROFILE DROPDOWN
// ===================================

const profileBtn = document.getElementById("profile-btn");

const profileDropdown = document.getElementById("profile-dropdown");

if (profileBtn && profileDropdown) {

    profileBtn.addEventListener("click", function(event) {

        event.stopPropagation();

        profileDropdown.hidden = !profileDropdown.hidden;

    });


    document.addEventListener("click", function(event) {

        if (!event.target.closest(".profile-container")) {
            profileDropdown.hidden = true;
        }

    });


    const dropdownItems = document.querySelectorAll(".dropdown-item");

    dropdownItems.forEach(function(item) {

        item.addEventListener("click", function() {

            const action = item.dataset.action;

            if (action === "profile") {
                alert("Student Profile - Coming Soon!");
            }

            else if (action === "settings") {
                alert("Settings - Coming Soon!");
            }

            else if (action === "logout") {
                alert("Logout functionality will be added with student login.");
            }

            profileDropdown.hidden = true;

        });

    });

}


// ======================================
// FIREBASE MATERIALS - STUDENT PORTAL
// ======================================

// All materials received from Firestore

let studentMaterials = [];


// ======================================
// OPEN PDF FROM GOOGLE DRIVE
// ======================================

function openMaterialPdf(item) {

    if (!item || !item.driveLink) {

        alert("PDF link is unavailable. Please contact your professor.");

        return;
    }

    try {

        const pdfUrl = new URL(item.driveLink);

        if (pdfUrl.protocol !== "https:") {

            alert("Invalid PDF link.");

            return;
        }

        window.open(pdfUrl.href, "_blank", "noopener,noreferrer");

    }

    catch (error) {

        console.error("PDF opening error:", error);

        alert("Unable to open this PDF. Please check the Google Drive link.");

    }

}


// ======================================
// CREATE MATERIAL CARD
// ======================================

function makeMaterialCard(item, showUnit = true) {

    const card = document.createElement("article");

    card.className = "uploaded-material-card";


    const info = document.createElement("div");


    const title = document.createElement("h3");

    title.textContent = item.title || "Untitled material";


    const details = document.createElement("p");

    const detailParts = [];

    if (showUnit && item.unit) {
        detailParts.push(item.unit);
    }

    if (item.fileName) {
        detailParts.push(item.fileName);
    } else {
        detailParts.push("PDF");
    }

    details.textContent = detailParts.join(" · ");


    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "Open PDF";

    button.className = "open-pdf-btn";


    button.addEventListener("click", function() {

        openMaterialPdf(item);

    });


    info.append(title, details);

    card.append(info, button);

    return card;

}


// ======================================
// NORMALIZE MATERIAL TYPES
// ======================================

function normalizeMaterialType(type) {

    const value = String(type || "")
        .trim()
        .toLowerCase();

    if (value === "notes" || value === "note") {
        return "notes";
    }

    if (value === "assignment" || value === "assignments") {
        return "assignment";
    }

    if (
        value === "previous paper" ||
        value === "previous papers"
    ) {
        return "previous paper";
    }

    return value;

}


// ======================================
// IDENTIFY UNIT NUMBER
// ======================================

function getUnitNumber(unit) {

    const value = String(unit || "").trim().toLowerCase();

    const match = value.match(/unit\s*(iv|iii|ii|i|[1-4])\b/);

    if (!match) {
        return null;
    }

    const unitValue = match[1];

    const romanNumbers = {
        "i": 1,
        "ii": 2,
        "iii": 3,
        "iv": 4
    };

    return romanNumbers[unitValue] || Number(unitValue);

}


// ======================================
// DISPLAY NOTES UNIT-WISE
// ======================================

function displayUnitNotes() {

    for (let unitNumber = 1; unitNumber <= 4; unitNumber++) {

        const container = document.getElementById(
            `notes-unit-${unitNumber}-materials`
        );

        if (!container) {
            continue;
        }

        // Find Notes belonging to this unit

        const matches = studentMaterials.filter(function(item) {

            return (
                normalizeMaterialType(item.type) === "notes" &&
                getUnitNumber(item.unit) === unitNumber
            );

        });


        // Clear previous content

        container.innerHTML = "";


        // Show message if no notes are uploaded

        if (matches.length === 0) {

            const message = document.createElement("p");

            message.textContent = "No notes uploaded for this unit yet.";

            container.appendChild(message);

            continue;

        }


        // Display all Notes for this unit

        matches.forEach(function(item) {

            container.appendChild(
                makeMaterialCard(item, false)
            );

        });

    }

}


// ======================================
// DISPLAY ASSIGNMENTS & PREVIOUS PAPERS
// ======================================

function displayCategoryMaterials(containerId, materialType) {

    const container = document.getElementById(containerId);

    if (!container) {
        return;
    }


    const matches = studentMaterials.filter(function(item) {

        return normalizeMaterialType(item.type) === materialType;

    });


    container.innerHTML = "";


    if (matches.length === 0) {

        const message = document.createElement("p");

        message.textContent = `No ${materialType} uploaded yet.`;

        container.appendChild(message);

        return;

    }


    matches.forEach(function(item) {

        container.appendChild(
            makeMaterialCard(item)
        );

    });

}


// ======================================
// REFRESH ALL STUDENT MATERIALS
// ======================================

function refreshStudentMaterials() {

    // Notes are displayed unit-wise

    displayUnitNotes();


    // Assignments remain unchanged

    displayCategoryMaterials(
        "assignments-materials",
        "assignment"
    );


    // Previous Papers remain unchanged

    displayCategoryMaterials(
        "papers-materials",
        "previous paper"
    );

}


// ======================================
// REAL-TIME FIRESTORE LISTENER
// ======================================

function listenForMaterials() {

    const materialsCollection = collection(db, "materials");

    onSnapshot(

        materialsCollection,

        function(snapshot) {

            studentMaterials = snapshot.docs.map(function(document) {

                return {
                    id: document.id,
                    ...document.data()
                };

            });


            console.log(
                "Student materials updated:",
                studentMaterials.length
            );
            console.log("ALL FIRESTORE MATERIALS:");
console.table(studentMaterials);

console.log("NOTES FILTER CHECK:");

studentMaterials.forEach(function(item) {

    console.log({
        title: item.title,
        type: item.type,
        unit: item.unit,
        normalizedType: normalizeMaterialType(item.type),
        detectedUnit: getUnitNumber(item.unit)
    });

});


            refreshStudentMaterials();

        },


        function(error) {

            console.error(
                "Firestore materials error:",
                error
            );

            alert(
                "Unable to load study materials. Please refresh the website."
            );

        }

    );

}


// ======================================
// START FIRESTORE LISTENER
// ======================================

listenForMaterials();

console.log("Physics Hub Firebase materials system loaded!");
