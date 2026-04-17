import { Router } from 'express';
import { body, param } from 'express-validator';

import { addFeedback, getFeedback } from '../controllers/feedbackController.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  [
    body('barterId').trim().isMongoId().withMessage('Valid barterId is required'),
    body('toUser').trim().isMongoId().withMessage('Valid toUser is required'),
    body('rating')
      .notEmpty()
      .withMessage('Rating is required')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be an integer between 1 and 5')
      .toInt(),
    body('comment')
      .optional()
      .isString()
      .withMessage('Comment must be a string')
      .trim()
      .isLength({ max: 500 })
      .withMessage('Comment cannot exceed 500 characters'),
  ],
  validate,
  addFeedback
);

router.get(
  '/:userId',
  [param('userId').trim().isMongoId().withMessage('Valid userId is required')],
  validate,
  getFeedback
);

export default router;
