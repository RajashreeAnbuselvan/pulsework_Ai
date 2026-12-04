
const cloudinary = require('../config/cloudinary');
const User = require('../models/User');

const uploadProfileImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an image to upload.'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'pulseworks/profile-images',
                    resource_type: 'image',
                    transformation: [
                        {
                            width: 500,
                            height: 500,
                            crop: 'limit'
                        }
                    ]
                },
                (error, result) => {
                    if (error) {
                        return reject(error);
                    }

                    resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        const oldPublicId = user.profileImage?.public_id;

        user.profileImage = {
            url: uploadResult.secure_url,
            public_id: uploadResult.public_id
        };

        await user.save();

        // Remove the previous image after the new one is saved.
        if (oldPublicId) {
            try {
                await cloudinary.uploader.destroy(oldPublicId);
            } catch (deleteError) {
                console.error(
                    'Previous profile image cleanup failed:',
                    deleteError.message
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Profile image uploaded successfully.',
            data: {
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadProfileImage
};
