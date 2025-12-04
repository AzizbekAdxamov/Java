import { Router } from 'express';
import { runAgent } from '../agent/agent.js';

const router = Router();

router.post('/agent', async (req, res, next) => {
  try {
    const { message } = req.body as { message?: string };
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log('User prompt:', message);
    const result = await runAgent(message);
    return res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
