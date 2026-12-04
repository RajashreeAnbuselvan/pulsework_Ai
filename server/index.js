
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const helmet = require('helmet');



dotenv.config();

const aiRoutes = require('./routes/ai.routes');

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const uploadRoutes = require('./routes/upload.routes');

const authMiddleware = require('./middlewares/auth.middleware');
const securityMiddleware = require('./middlewares/security.middleware');

const notFoundMiddleware = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const taskRoutes = require('./routes/task.routes');
const taskAttachmentRoutes = require('./routes/taskAttachment.routes');

const app = express();

app.use(helmet());

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({
    extended: false,
    limit: '10kb'
}));

app.use(cookieParser());
app.use(morgan('dev'));
app.use(securityMiddleware);
app.use('/api/tasks', taskRoutes);


app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'PulseWorks AI backend is running!',
        data: {
            database: mongoose.connection.readyState === 1
                ? 'Connected'
                : 'Disconnected'
        }
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/tasks', taskAttachmentRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/protected', authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'You have accessed a protected route!',
        data: {
            user: req.user
        }
    });
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing from .env');
        }

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log('-----------------------------------');
            console.log('PulseWorks AI Backend Started');
            console.log('MongoDB connected successfully');
            console.log(`Server running on port ${PORT}`);
            console.log('Cloudinary upload routes loaded');
            console.log('Error handling middleware loaded');
            console.log('-----------------------------------');
        });

    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();
