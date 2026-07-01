import { Router } from 'express';
import { requireUser } from '../middleware/currentUser.js';
import {
  createRequest,
  myRequests,
  incomingRequests,
  updateRequestStatus,
} from '../controllers/requestController.js';

const router = Router();

router.post('/', requireUser, createRequest);
router.get('/mine', requireUser, myRequests);
router.get('/incoming', requireUser, incomingRequests);
router.put('/:id', requireUser, updateRequestStatus);

export default router;
