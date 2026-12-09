
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');

dotenv.config();

const connectDB = require('./config/db');

const authRoutes = require("./routes/auth.routes");
const taskRoutes = require('./routes/task.routes');
const taskAttachmentRoutes = require('./routes/taskAttachment.routes');
const aiRoutes = require('./routes/ai.routes');
const adminRoutes = require('./routes/admin.routes');
const uploadRoutes = require('./routes/upload.routes');

const authMiddleware = require('./middlewares/auth.middleware');
const securityMiddleware = require('./middlewares/security.middleware');
const notFoundMiddleware = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(securityMiddleware);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'PulseWorks AI backend is running!',
        data: {
            database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
        }
    });
});

// Primary API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tasks', taskAttachmentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);

// v1 aliases (PDF spec)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/tasks', taskAttachmentRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from .env');

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log('-----------------------------------');
            console.log('PulseWorks AI Backend Started');
            console.log(`Server running on port ${PORT}`);
            console.log('Local file uploads: server/uploads');
            console.log('-----------------------------------');
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();
