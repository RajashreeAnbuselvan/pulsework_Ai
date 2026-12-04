
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB...');

        const connection = await mongoose.connect(
            process.env.MONGO_URI,
            {
                serverSelectionTimeoutMS: 5000
            }
        );

        console.log('MongoDB connected successfully!');
        console.log('Database name:', connection.connection.name);

        return true;

    } catch (error) {
        console.error('MongoDB connection failed!');
        console.error(error.message);
        throw error;
    }
};

module.exports = connectDB;
