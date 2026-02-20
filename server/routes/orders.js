const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Item = require('../models/Item');
const auth = require('../middleware/auth');

// @route   POST /api/orders
// @desc    Place order from cart
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id }).populate('items.item');

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const orders = [];
        const invalidItems = [];

        // Process each item in cart
        for (const cartItem of cart.items) {
            const item = await Item.findById(cartItem.item._id);

            // Skip if item doesn't exist or already sold
            if (!item || item.status === 'sold') {
                invalidItems.push(cartItem.item.title);
                continue;
            }

            // Create order
            const order = await Order.create({
                buyer: req.user._id,
                seller: item.seller,
                item: item._id,
                price: item.price,
                status: 'completed'
            });

            // Mark item as sold
            item.status = 'sold';
            await item.save();

            orders.push(order);
        }

        // Clear cart
        cart.items = [];
        await cart.save();

        // Populate orders
        const populatedOrders = await Order.find({ _id: { $in: orders.map(o => o._id) } })
            .populate('buyer', 'name email college')
            .populate('seller', 'name email college')
            .populate('item');

        res.json({
            success: true,
            message: `Order placed successfully! ${orders.length} item(s) purchased.`,
            orders: populatedOrders,
            invalidItems: invalidItems.length > 0 ? invalidItems : undefined
        });
    } catch (error) {
        console.error('Error placing order:', error);
        res.status(500).json({ message: 'Server error placing order' });
    }
});

// @route   GET /api/orders/buyer
// @desc    Get buyer's orders (purchases)
// @access  Private
router.get('/buyer', auth, async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id })
            .populate('seller', 'name email phone college')
            .populate('item')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        console.error('Error fetching buyer orders:', error);
        res.status(500).json({ message: 'Server error fetching orders' });
    }
});

// @route   GET /api/orders/seller
// @desc    Get seller's orders (sales)
// @access  Private
router.get('/seller', auth, async (req, res) => {
    try {
        const orders = await Order.find({ seller: req.user._id })
            .populate('buyer', 'name email phone college')
            .populate('item')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        console.error('Error fetching seller orders:', error);
        res.status(500).json({ message: 'Server error fetching orders' });
    }
});

module.exports = router;
