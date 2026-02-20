const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Item = require('../models/Item');
const auth = require('../middleware/auth');

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id })
            .populate({
                path: 'items.item',
                populate: { path: 'seller', select: 'name email college' }
            });

        if (!cart) {
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        // Filter out items that are sold or don't exist
        cart.items = cart.items.filter(cartItem =>
            cartItem.item && cartItem.item.status === 'available'
        );
        await cart.save();

        res.json({
            success: true,
            cart
        });
    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({ message: 'Server error fetching cart' });
    }
});

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { itemId } = req.body;

        // Check if item exists and is available
        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (item.status === 'sold') {
            return res.status(400).json({ message: 'Item is already sold' });
        }

        // Check if user is trying to buy their own item
        if (item.seller.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot buy your own item' });
        }

        // Find or create cart
        let cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        // Check if item already in cart
        const existingItem = cart.items.find(
            cartItem => cartItem.item.toString() === itemId
        );

        if (existingItem) {
            return res.status(400).json({ message: 'Item already in cart' });
        }

        // Add item to cart
        cart.items.push({ item: itemId });
        await cart.save();

        // Populate and return
        cart = await Cart.findById(cart._id).populate({
            path: 'items.item',
            populate: { path: 'seller', select: 'name email college' }
        });

        res.json({
            success: true,
            message: 'Item added to cart',
            cart
        });
    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ message: 'Server error adding to cart' });
    }
});

// @route   DELETE /api/cart/:itemId
// @desc    Remove item from cart
// @access  Private
router.delete('/:itemId', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(
            cartItem => cartItem.item.toString() !== req.params.itemId
        );

        await cart.save();

        res.json({
            success: true,
            message: 'Item removed from cart',
            cart
        });
    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({ message: 'Server error removing from cart' });
    }
});

// @route   DELETE /api/cart
// @desc    Clear cart
// @access  Private
router.delete('/', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = [];
        await cart.save();

        res.json({
            success: true,
            message: 'Cart cleared'
        });
    } catch (error) {
        console.error('Error clearing cart:', error);
        res.status(500).json({ message: 'Server error clearing cart' });
    }
});

module.exports = router;
