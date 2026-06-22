import { Router } from 'express';
import { requireUser } from '../middleware/currentUser.js';
import { imageUploadMiddleware } from '../middleware/imageUpload.js';
import {
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  myItems,
} from '../controllers/itemController.js';

const handleUpload = imageUploadMiddleware('image');

const router = Router();

router.get('/', listItems);
router.get('/mine', requireUser, myItems);
router.get('/:id', getItem);
router.post('/', requireUser, handleUpload, createItem);
router.put('/:id', requireUser, handleUpload, updateItem);
router.delete('/:id', requireUser, deleteItem);

export default router;
