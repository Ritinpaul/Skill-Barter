import { Router } from 'express';
import { body, param } from 'express-validator';

import { addSkill, deleteSkill, getAllSkills, getMySkills } from '../controllers/skillController.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post(
  '/add',
  [
    body('skillName')
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Skill name must be 2-80 characters'),
    body('type').isIn(['offer', 'want']).withMessage('Type must be offer or want'),
    body('category')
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
      .withMessage('Invalid category'),
    body('proficiencyLevel')
      .optional()
      .isIn(['Beginner', 'Intermediate', 'Advanced'])
      .withMessage('Invalid proficiency level'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 chars'),
  ],
  validate,
  addSkill
);

router.get('/my', getMySkills);
router.get('/all', getAllSkills);

router.delete('/:id', [param('id').isMongoId().withMessage('Invalid skill id')], validate, deleteSkill);

export default router;
