import { Router } from 'express';
import { body, param } from 'express-validator';

import {
  acceptRequest,
  cancelRequest,
  completeRequest,
  getMyRequests,
  rejectRequest,
  sendRequest,
} from '../controllers/barterController.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post(
  '/request',
  [
    body('receiverId').isMongoId().withMessage('receiverId must be a valid id'),
    body('skillOfferedId').isMongoId().withMessage('skillOfferedId must be a valid id'),
    body('skillRequestedId').isMongoId().withMessage('skillRequestedId must be a valid id'),
    body('message').optional().trim().isLength({ max: 300 }).withMessage('Message cannot exceed 300 chars'),
  ],
  validate,
  sendRequest
);

router.put('/accept/:id', [param('id').isMongoId().withMessage('Invalid request id')], validate, acceptRequest);
router.put('/reject/:id', [param('id').isMongoId().withMessage('Invalid request id')], validate, rejectRequest);
router.put('/cancel/:id', [param('id').isMongoId().withMessage('Invalid request id')], validate, cancelRequest);
router.put('/complete/:id', [param('id').isMongoId().withMessage('Invalid request id')], validate, completeRequest);

router.get('/my-requests', getMyRequests);

export default router;
