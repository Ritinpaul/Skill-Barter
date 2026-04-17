import { Router } from 'express';
import { body, param, query } from 'express-validator';

import {
  getAllUsers,
  getProfile,
  searchUsersBySkill,
  updateProfile,
  uploadProfileImage,
} from '../controllers/userController.js';
import validate from '../middleware/validate.js';

const router = Router();

router.get('/all', getAllUsers);

router.get(
  '/search',
  [
    query('skill')
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Skill query must be 2-80 characters'),
  ],
  validate,
  searchUsersBySkill
);

router.get('/:id', [param('id').isMongoId().withMessage('Invalid user id')], validate, getProfile);

router.put(
  '/update',
  [
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 chars'),
    body('bio').optional().trim().isLength({ max: 300 }).withMessage('Bio cannot exceed 300 chars'),
    body('college')
      .optional()
      .trim()
      .isLength({ max: 120 })
      .withMessage('College cannot exceed 120 chars'),
  ],
  validate,
  updateProfile
);

router.post(
  '/upload-image',
  [
    body('imageBase64')
      .trim()
      .notEmpty()
      .withMessage('imageBase64 is required')
      .isString()
      .withMessage('imageBase64 must be a string'),
  ],
  validate,
  uploadProfileImage
);

export default router;
