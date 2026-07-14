import { Router } from 'express';
import { requireUser, requireRole } from '../middleware/currentUser.js';
import { listUsers, deleteUser, stats } from '../controllers/adminController.js';

const router = Router();

router.use(requireUser, requireRole('admin'));

router.get('/users', listUsers);
router.delete('/users/:id', deleteUser);
router.get('/stats', stats);

export default router;
