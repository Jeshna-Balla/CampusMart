const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Item = require('../models/Item');
const auth = require('../middleware/auth');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'item-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// @route   GET /api/items
// @desc    Get all items with optional filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, search, minPrice, maxPrice, status } = req.query;

        let query = {};

        // Filter by category
        if (category && category !== 'All') {
            query.category = category;
        }

        // Search by title or description
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Filter by status
        if (status) {
            query.status = status;
        } else {
            query.status = 'available'; // Default to available items
        }

        const items = await Item.find(query)
            .populate('seller', 'name email phone college')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: items.length,
            items
        });
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ message: 'Server error fetching items' });
    }
});

// @route   GET /api/items/:id
// @desc    Get single item by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('seller', 'name email phone college');

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json({
            success: true,
            item
        });
    } catch (error) {
        console.error('Error fetching item:', error);
        res.status(500).json({ message: 'Server error fetching item' });
    }
});

// @route   GET /api/items/user/:userId
// @desc    Get items by user ID
// @access  Public
router.get('/user/:userId', async (req, res) => {
    try {
        const items = await Item.find({ seller: req.params.userId })
            .populate('seller', 'name email phone college')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: items.length,
            items
        });
    } catch (error) {
        console.error('Error fetching user items:', error);
        res.status(500).json({ message: 'Server error fetching user items' });
    }
});

// @route   POST /api/items
// @desc    Create new item
// @access  Private
router.post('/', auth, upload.array('images', 5), async (req, res) => {
    try {
        const { title, description, price, category, condition } = req.body;

        // Get image filenames
        const images = req.files ? req.files.map(file => file.filename) : [];

        const item = await Item.create({
            title,
            description,
            price,
            category,
            condition,
            images,
            seller: req.user._id
        });

        const populatedItem = await Item.findById(item._id)
            .populate('seller', 'name email phone college');

        res.status(201).json({
            success: true,
            item: populatedItem
        });
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ message: error.message || 'Server error creating item' });
    }
});

// @route   PUT /api/items/:id
// @desc    Update item
// @access  Private (owner only)
router.put('/:id', auth, upload.array('images', 5), async (req, res) => {
    try {
        let item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Check if user is the owner
        if (item.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this item' });
        }

        const { title, description, price, category, condition, status } = req.body;

        // Update fields
        if (title) item.title = title;
        if (description) item.description = description;
        if (price) item.price = price;
        if (category) item.category = category;
        if (condition) item.condition = condition;
        if (status) item.status = status;

        // Add new images if uploaded
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => file.filename);
            item.images = [...item.images, ...newImages];
        }

        await item.save();

        const updatedItem = await Item.findById(item._id)
            .populate('seller', 'name email phone college');

        res.json({
            success: true,
            item: updatedItem
        });
    } catch (error) {
        console.error('Error updating item:', error);
        res.status(500).json({ message: 'Server error updating item' });
    }
});

// @route   DELETE /api/items/:id
// @desc    Delete item
// @access  Private (owner only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Check if user is the owner
        if (item.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this item' });
        }

        // Delete associated images
        if (item.images && item.images.length > 0) {
            item.images.forEach(image => {
                const imagePath = path.join(uploadDir, image);
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Item deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting item:', error);
        res.status(500).json({ message: 'Server error deleting item' });
    }
});

module.exports = router;
