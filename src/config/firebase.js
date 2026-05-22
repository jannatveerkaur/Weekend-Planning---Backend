// Firebase Configuration
const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

const initializeFirebase = () => {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

    console.log('Firebase initialized successfully');
    return admin;
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    // Don't exit, Firebase is optional
  }
};

module.exports = {
  admin,
  initializeFirebase,
};
