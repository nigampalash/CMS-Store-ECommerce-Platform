import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';

const router = Router();

router.post('/size-recommendation', AIController.recommendSize);
router.get('/search', AIController.searchAI);
router.post('/chat', AIController.chatAI);

export default router;
