import { Router } from 'express';
import { param, query } from 'express-validator';

import { getMatches, getMatchWithUser } from '../controllers/matchController.js';
import validate from '../middleware/validate.js';

const router = Router();

const categoryValidation = () =>
  query('category')
    .optional()
    .isIn([
      'Programming',
      'Design',
      'Data Science',
      'Marketing',
      'Music',
      'Language',
      'Photography',
      'Writing',
      'Other',
    ])
    .withMessage('Invalid category filter');

router.get('/', [categoryValidation()], validate, getMatches);

router.get(
  '/:userId',
  [param('userId').isMongoId().withMessage('Invalid user id'), categoryValidation()],
  validate,
  getMatchWithUser
);

export default router;
