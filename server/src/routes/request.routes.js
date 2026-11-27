import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as requestController from '../controllers/request.controller.js';

const router = Router();
router.use(requireAuth);
router.route('/').get(requestController.list).post(requestController.create);
router.route('/:id').get(requestController.getOne).patch(requestController.update).delete(requestController.remove);
router.patch('/:id/status', requestController.changeStatus);
router.post('/:id/notes', requestController.addNote);
export default router;
