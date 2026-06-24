import { Request, Response } from 'express';
import { GeminiService } from '../services/gemini.service';
import { prisma } from '../config/db';

export class AIController {
  /**
   * Evaluates student metrics and generates an AI sizing recommendation
   */
  static async recommendSize(req: Request, res: Response) {
    try {
      const { height, weight, age, gender, classRange } = req.body;

      if (!height || !weight || !age || !gender || !classRange) {
        return res.status(400).json({ message: 'height, weight, age, gender, and classRange are required' });
      }

      const recommendation = await GeminiService.recommendSize({
        height: parseFloat(height),
        weight: parseFloat(weight),
        age: parseInt(age),
        gender,
        classRange
      });

      return res.status(200).json(recommendation);
    } catch (error: any) {
      console.error('AI recommendSize error:', error);
      return res.status(500).json({ message: 'AI sizing calculation failed', error: error.message });
    }
  }

  /**
   * Performs a Natural Language Search by parsing queries and executing a dynamic PostgreSQL filter
   */
  static async searchAI(req: Request, res: Response) {
    try {
      const { query } = req.query;

      if (!query) {
        return res.status(400).json({ message: 'Search query parameter is required' });
      }

      console.log(`[AI SEARCH] Parsing natural language query: "${query}"`);
      const parsedFilters = await GeminiService.parseSearchQuery(String(query));
      console.log('[AI SEARCH] Parsed filters output:', parsedFilters);

      const whereClause: any = {};

      if (parsedFilters.category) {
        whereClause.category = { name: { contains: parsedFilters.category, mode: 'insensitive' } };
      }

      if (parsedFilters.gender) {
        whereClause.gender = parsedFilters.gender.toUpperCase() as Gender;
      }

      if (parsedFilters.size) {
        whereClause.size = { equals: parsedFilters.size, mode: 'insensitive' };
      }

      if (parsedFilters.classRange) {
        whereClause.classRange = { contains: parsedFilters.classRange, mode: 'insensitive' };
      }

      if (parsedFilters.maxPrice) {
        whereClause.price = { lte: parsedFilters.maxPrice };
      }

      if (parsedFilters.searchText) {
        if (!whereClause.OR) whereClause.OR = [];
        whereClause.OR.push(
          { title: { contains: parsedFilters.searchText, mode: 'insensitive' } },
          { description: { contains: parsedFilters.searchText, mode: 'insensitive' } }
        );
      }

      const products = await prisma.product.findMany({
        where: whereClause,
        include: { category: true }
      });

      return res.status(200).json({
        filters: parsedFilters,
        products
      });
    } catch (error: any) {
      console.error('AI search error:', error);
      return res.status(500).json({ message: 'AI search calculation failed', error: error.message });
    }
  }

  /**
   * Responds to users with stateful knowledge-informed responses
   */
  static async chatAI(req: Request, res: Response) {
    try {
      const { message, history } = req.body;

      if (!message) {
        return res.status(400).json({ message: 'Message parameter is required' });
      }

      const chatHistory = history || [];
      const reply = await GeminiService.askChatbot(chatHistory, message);

      return res.status(200).json({ reply });
    } catch (error: any) {
      console.error('AI chat error:', error);
      return res.status(500).json({ message: 'AI Chatbot processing failed', error: error.message });
    }
  }
}
