const express = require('express');
const router = express.Router();
const Guest = require('../models/Guest');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/guests - Admin gets all, User gets their own
router.get('/', auth, async (req, res) => {
  try {
    let guests;
    if (req.user.role === 'admin') {
      guests = await Guest.find().populate('userId', 'name email');
    } else {
      guests = await Guest.find({ userId: req.user.id });
    }
    res.json(guests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/guests - Admin only
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, phone, numberOfPeople, userId } = req.body;
    if (!name || !email || !phone || !numberOfPeople || !userId) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const guest = await Guest.create({ name, email, phone, numberOfPeople, userId });
    res.status(201).json(guest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/guests/:id - Admin can update all fields; User can only update rsvpStatus of their own
router.put('/:id', auth, async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);
    if (!guest) return res.status(404).json({ message: 'Guest not found' });

    if (req.user.role === 'admin') {
      const { name, email, phone, numberOfPeople, rsvpStatus, userId } = req.body;
      if (name) guest.name = name;
      if (email) guest.email = email;
      if (phone) guest.phone = phone;
      if (numberOfPeople) guest.numberOfPeople = numberOfPeople;
      if (rsvpStatus) guest.rsvpStatus = rsvpStatus;
      if (userId) guest.userId = userId;
    } else {
      // User can only update their own RSVP
      if (guest.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (req.body.rsvpStatus) guest.rsvpStatus = req.body.rsvpStatus;
    }

    await guest.save();
    res.json(guest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/guests/:id - Admin only
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const guest = await Guest.findByIdAndDelete(req.params.id);
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json({ message: 'Guest deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
