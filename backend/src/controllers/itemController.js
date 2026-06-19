import Item from '../models/Item.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/items  (public list with optional filters)
// Only the donor's display name is exposed here — email/phone are PII and
// must not be reachable by an unauthenticated request.
export async function listItems(req, res) {
  try {
    const { category, status, q } = req.query;
    const filter = {};
    if (typeof category === 'string' && category) filter.category = category;
    if (typeof status === 'string' && status) filter.status = status;
    if (typeof q === 'string' && q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
    const items = await Item.find(filter)
      .populate('donor', 'name')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load items' });
  }
}

// GET /api/items/:id
// Contact info (phone) is only revealed to a logged-in user, not to
// anonymous visitors.
export async function getItem(req, res) {
  try {
    const populateFields = req.user ? 'name email phone' : 'name';
    const item = await Item.findById(req.params.id).populate('donor', populateFields);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load item' });
  }
}

// POST /api/items  (donor creates)
export async function createItem(req, res) {
  try {
    const { title, description, category, condition, location } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const item = await Item.create({
      title,
      description,
      category,
      condition,
      location,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : '',
      donor: req.user._id,
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create item' });
  }
}

// PUT /api/items/:id  (owner updates)
export async function updateItem(req, res) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.donor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const fields = ['title', 'description', 'category', 'condition', 'location', 'status'];
    for (const f of fields) {
      if (req.body[f] !== undefined) item[f] = req.body[f];
    }
    if (req.file) item.imageUrl = `/uploads/${req.file.filename}`;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update item' });
  }
}

// DELETE /api/items/:id  (owner or admin)
export async function deleteItem(req, res) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.donor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete item' });
  }
}

// GET /api/items/mine  (donor's own items)
export async function myItems(req, res) {
  try {
    const items = await Item.find({ donor: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load items' });
  }
}
