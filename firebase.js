
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

import { getStorage } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyDXMsfW37x-ARUzB5VNPPZ4YJl8ZkTlXes",
    authDomain: "physics-hub-cdff6.firebaseapp.com",
    projectId: "physics-hub-cdff6",
    storageBucket: "physics-hub-cdff6.firebasestorage.app",
    messagingSenderId: "894433937437",
    appId: "1:894433937437:web:2b6ecd95ae4d57dadd5ef4"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
