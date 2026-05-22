// Cloudinary Configuration
const cloudinary = require('cloudinary').v2;

const initializeCloudinary = () => {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    console.log('Cloudinary initialized successfully');
    return cloudinary;
  } catch (error) {
    console.error('Error initializing Cloudinary:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  initializeCloudinary,
};
