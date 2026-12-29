import { app, auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";

import {
    collection,
    addDoc,
    getDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

async function testFirestore() {
    try {
        console.log("Firebase connected:", app.name);

        // Ask for professor login details
        const email = prompt("Enter professor email:");
        const password = prompt("Enter professor password:");

        // Sign in
        await signInWithEmailAndPassword(auth, email, password);
        console.log("Professor login successful!");

        // Add a temporary test document
        const docRef = await addDoc(collection(db, "materials"), {
            title: "Firebase Test Material",
            unit: "Unit 1",
            topic: "Test Topic",
            category: "Notes",
            createdAt: new Date()
        });

        console.log("Firestore write successful!");

        // Read the document
        const savedDoc = await getDoc(doc(db, "materials", docRef.id));

        console.log("Firestore read successful:", savedDoc.data());

        // Delete the temporary document
        await deleteDoc(docRef);

        console.log("Test document deleted successfully!");

        await signOut(auth);

    } catch (error) {
        console.error("Firebase test failed:", error);
    }
}

testFirestore();