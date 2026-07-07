import User from '../models/User.js';
import Item from '../models/Item.js';
import Request from '../models/Request.js';

function requireAdmin(req, res) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Admin only' });
    return false;
  }
  return true;
}

// GET /api/admin/users
export async function listUsers(req, res) {
  if (!requireAdmin(req, res)) return;
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
}

// DELETE /api/admin/users/:id
export async function deleteUser(req, res) {
  if (!requireAdmin(req, res)) return;
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
}

// GET /api/admin/stats
export async function stats(req, res) {
  if (!requireAdmin(req, res)) return;
  const [users, items, requests] = await Promise.all([
    User.countDocuments(),
    Item.countDocuments(),
    Request.countDocuments(),
  ]);
  res.json({ users, items, requests });
}
