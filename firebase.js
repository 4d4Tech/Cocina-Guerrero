// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBUrlbqpSfARa3L0RQa_gzsCs_Wvw9rtkM",
    authDomain: "cocinaguerrero-4e950.firebaseapp.com",
    projectId: "cocinaguerrero-4e950",
    storageBucket: "cocinaguerrero-4e950.firebasestorage.app",
    messagingSenderId: "1080500916436",
    appId: "1:1080500916436:web:e77e5567651cf26061eb41",
    measurementId: "G-K1XWS2K9CJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);