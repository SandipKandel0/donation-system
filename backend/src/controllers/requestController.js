import Request from '../models/Request.js';
import Item from '../models/Item.js';

// POST /api/requests  (receiver requests an item)
export async function createRequest(req, res) {
  try {
    const { itemId, message } = req.body;
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.status !== 'available') {
      return res.status(400).json({ message: 'Item is not available' });
    }
    if (String(item.donor) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot request your own item' });
    }
    const request = await Request.create({
      item: item._id,
      receiver: req.user._id,
      message,
    });
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
}

// GET /api/requests/mine  (receiver's own requests)
export async function myRequests(req, res) {
  try {
    const requests = await Request.find({ receiver: req.user._id })
      .populate({ path: 'item', populate: { path: 'donor', select: 'name email' } })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
}

// GET /api/requests/incoming  (requests on the donor's items)
export async function incomingRequests(req, res) {
  try {
    const myItems = await Item.find({ donor: req.user._id }).select('_id');
    const ids = myItems.map((i) => i._id);
    const requests = await Request.find({ item: { $in: ids } })
      .populate('item', 'title status')
      .populate('receiver', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
}

// PUT /api/requests/:id  (donor approves/rejects/completes)
export async function updateRequestStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const request = await Request.findById(req.params.id).populate('item');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (String(request.item.donor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    request.status = status;
    await request.save();

    // keep item status in sync
    if (status === 'approved') request.item.status = 'reserved';
    if (status === 'completed') request.item.status = 'donated';
    if (status === 'rejected') request.item.status = 'available';
    await request.item.save();

    res.json(request);
  } catch (err) {
    res.status(500).json({ message: 'Request failed' });
  }
}
