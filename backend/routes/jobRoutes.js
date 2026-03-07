import express from 'express';
import * as jobController from '../controllers/jobController.js';
import authenticateToken from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', jobController.createJob);
router.get('/', jobController.getJobs);
router.put('/:id', jobController.updateJob);
router.delete('/:id', jobController.deleteJob);

export default router;
