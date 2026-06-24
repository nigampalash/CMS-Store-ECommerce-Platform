import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'dummy_key';
const genAI = apiKey !== 'dummy_key' ? new GoogleGenerativeAI(apiKey) : null;

const FAQ_CONTEXT = `
CMS Store System Context and Knowledge Base:
- CMS Store is the official eCommerce platform for City Montessori School (CMS), Lucknow.
- Products sold include: school uniforms (summer and winter collections), sports uniforms, school bags, insulated water bottles, school shoes (velcro for primary, lace-up for secondary), books, stationery, belts, ties, socks, and ID cards.
- Campuses: Gomti Nagar Campus, Station Road Campus, Kanpur Road Campus, Aliganj Campus, Ayodhya Road Campus, Chowk Campus, RDSO Campus, Indira Nagar Campus.
- Sizing Standards:
  - Uniform Sizes: XS (Nursery/KG, Age 3-5, Height 90-110cm), S (Class 1-5, Age 5-9, Height 110-130cm), M (Class 6-8, Age 9-13, Height 130-150cm), L (Class 9-10, Age 13-15, Height 150-165cm), XL (Class 11-12, Age 15+, Height 165cm+).
  - Shoe Sizes: Velcro shoes size 4-7 (Class 1-5), Lace-up shoes size 6-11 (Class 6-12).
- Uniform Trial Booking: Parents can book an in-person measurement trial appointment at any campus store. Bookings require scheduling a specific date and time slot.
- Order Options: 
  1. Campus Pickup: Free pickup. Orders are packed and ready at the selected campus counter within 48 hours.
  2. Home Shipping: Cost ₹100 flat rate across Lucknow, delivered within 3-5 days.
- Return/Refund Policy: Uniforms and shoes can be returned or exchanged within 7 days of purchase if tags are intact and they are unworn. Refunds are processed to the original payment method in 5-7 business days.
- Customer Support: Email support@cmsstore.com, Hotline: +91-522-2618888 (Mon-Sat, 8:00 AM - 4:00 PM).
`;

export class GeminiService {
  /**
   * AI-powered Smart Size Recommendation
   */
  static async recommendSize(data: {
    height: number;
    weight: number;
    age: number;
    gender: string;
    classRange: string;
  }): Promise<{ size: string; confidence: number; reason: string }> {
    const { height, weight, age, gender, classRange } = data;

    if (!genAI) {
      // Fallback rule-based matching if Gemini API key is missing
      console.log('Gemini API key missing. Using rule-based size recommendation fallback.');
      let size = 'M';
      let reason = 'Based on standard class metrics and average school height profiles.';
      if (height < 110 || age <= 5) {
        size = 'XS';
        reason = 'Suggested XS based on height under 110cm and nursery age profile.';
      } else if (height < 130 || age <= 9) {
        size = 'S';
        reason = 'Suggested S based on primary class metrics (Class 1-5) and height under 130cm.';
      } else if (height < 150 || age <= 13) {
        size = 'M';
        reason = 'Suggested M based on middle class metrics (Class 6-8) and height under 150cm.';
      } else if (height < 165 || age <= 15) {
        size = 'L';
        reason = 'Suggested L based on secondary class metrics (Class 9-10) and height under 165cm.';
      } else {
        size = 'XL';
        reason = 'Suggested XL based on senior school metrics (Class 11-12) and height over 165cm.';
      }
      return { size, confidence: 90, reason };
    }

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `
        You are the CMS Store AI sizing specialist.
        Based on the CMS sizing specifications:
        - XS: Nursery/KG, Age 3-5, Height 90-110cm
        - S: Class 1-5, Age 5-9, Height 110-130cm
        - M: Class 6-8, Age 9-13, Height 130-150cm
        - L: Class 9-10, Age 13-15, Height 150-165cm
        - XL: Class 11-12, Age 15+, Height 165cm+

        Analyze this student's stats:
        - Height: ${height} cm
        - Weight: ${weight} kg
        - Age: ${age} years
        - Gender: ${gender}
        - Class Range: ${classRange}

        Recommend the correct uniform size (XS, S, M, L, XL).
        Respond ONLY with a valid JSON object in this exact format:
        {
          "size": "XS|S|M|L|XL",
          "confidence": 85,
          "reason": "Clear explanation of sizing choice matching class and height."
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const cleanJsonText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJsonText);
    } catch (error: any) {
      console.error('Error in Gemini size recommendation:', error.message);
      return {
        size: 'M',
        confidence: 70,
        reason: 'Fallback size recommended. There was an error calculating the AI recommendation.'
      };
    }
  }

  /**
   * AI-powered Natural Language Search Parser
   */
  static async parseSearchQuery(query: string): Promise<{
    category?: string;
    gender?: string;
    maxPrice?: number;
    size?: string;
    classRange?: string;
    searchText?: string;
  }> {
    if (!genAI) {
      // Fallback regex parsing if API key is missing
      console.log('Gemini API key missing. Using regex parser fallback.');
      const q = query.toLowerCase();
      const result: any = { searchText: query };

      if (q.includes('uniform') || q.includes('shirt') || q.includes('skirt') || q.includes('blazer') || q.includes('frock')) {
        result.category = 'Uniform';
      } else if (q.includes('bag') || q.includes('backpack')) {
        result.category = 'Bags';
      } else if (q.includes('bottle') || q.includes('flask')) {
        result.category = 'Bottles';
      } else if (q.includes('shoe') || q.includes('socks')) {
        result.category = 'Shoes';
      } else if (q.includes('pencil') || q.includes('pen') || q.includes('stationery') || q.includes('kit') || q.includes('notebook')) {
        result.category = 'Stationery';
      }

      if (q.includes('girl') || q.includes('female')) {
        result.gender = 'GIRL';
      } else if (q.includes('boy') || q.includes('male')) {
        result.gender = 'BOY';
      }

      const underPriceMatch = q.match(/under\s*(?:rs|inr|₹)?\s*(\d+)/i) || q.match(/below\s*(?:rs|inr|₹)?\s*(\d+)/i);
      if (underPriceMatch) {
        result.maxPrice = parseInt(underPriceMatch[1], 10);
      }

      const sizeMatch = q.match(/\bsize\s*([xs|s|m|l|xl|\d]+)\b/i);
      if (sizeMatch) {
        result.size = sizeMatch[1].toUpperCase();
      }

      const classMatch = q.match(/class\s*(\d+)/i) || q.match(/grade\s*(\d+)/i);
      if (classMatch) {
        result.classRange = `Class ${classMatch[1]}`;
      } else if (q.includes('nursery')) {
        result.classRange = 'Nursery';
      } else if (q.includes('kg')) {
        result.classRange = 'KG';
      }

      return result;
    }

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `
        You are the search parsing assistant for CMS Store.
        Convert the natural language search query into structured search filters.
        Available categories: "Uniform", "Bags", "Bottles", "Stationery", "Shoes", "Books".
        Available genders: "BOY", "GIRL", "UNISEX".
        Available sizes: "XS", "S", "M", "L", "XL", or numeric shoe sizes like "6", "8".

        Query: "${query}"

        Respond ONLY with a valid JSON in this exact format:
        {
          "category": "Uniform|Bags|Bottles|Stationery|Shoes|Books" (optional),
          "gender": "BOY|GIRL|UNISEX" (optional),
          "maxPrice": 500 (optional, number),
          "size": "XS|S|M|L|XL|8" (optional),
          "classRange": "Nursery|KG|Class 1-5|Class 6-12" (optional),
          "searchText": "Keyword matching terms" (optional)
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const cleanJsonText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJsonText);
    } catch (error) {
      console.error('Error parsing search with Gemini:', error);
      return { searchText: query };
    }
  }

  /**
   * Stateful/Contextual CMS Store AI Assistant Chatbot
   */
  static async askChatbot(history: { role: 'user' | 'model'; parts: string }[], userMessage: string): Promise<string> {
    if (!genAI) {
      // Rule-based chatbot chatbot fallback
      console.log('Gemini API key missing. Using rule-based chatbot chatbot fallback.');
      const msg = userMessage.toLowerCase();
      if (msg.includes('hello') || msg.includes('hi ') || msg.includes('hey')) {
        return 'Hello! Welcome to the CMS Store AI Assistant. How can I help you find uniforms, bags, bottles, or track your orders today?';
      }
      if (msg.includes('track') || msg.includes('order status') || msg.includes('delivery')) {
        return 'To track your order, please log into your account and navigate to the "Track Orders" section in your Dashboard. We offer Home Delivery within 3-5 days (₹100 charge) or free Campus Pickup within 48 hours.';
      }
      if (msg.includes('size') || msg.includes('recommend') || msg.includes('fitting')) {
        return 'We have an AI sizing recommender! You can input your child’s age, height, weight, and class on the product page, and we will recommend the best fit (XS, S, M, L, or XL). You can also book a trial appointment at the school campus.';
      }
      if (msg.includes('return') || msg.includes('refund') || msg.includes('exchange')) {
        return 'We offer a 7-day return/exchange policy for all unworn uniforms and shoes with tags intact. Refunds are sent back to your original payment method within 5-7 working days of checking the product.';
      }
      if (msg.includes('campus') || msg.includes('location') || msg.includes('branch')) {
        return 'CMS has multiple campuses in Lucknow: Gomti Nagar, Station Road, Kanpur Road, Aliganj, and Ayodhya Road. Each campus has a dedicated pickup counter for store orders.';
      }
      return 'I am the CMS Store AI assistant. I can guide you through uniform sizing, campus details, shipping/refund options, and order support. How can I help you?';
    }

    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: `You are the friendly, professional CMS Store AI Assistant (chatbot). 
          Your job is to assist students, parents, and admins with product recommendations, order tracking help, 
          uniform sizing guidance, campus details, refund policies, and store FAQs.
          Always base your answers on the following CMS Store knowledge context:
          ---
          ${FAQ_CONTEXT}
          ---
          Be concise and clear. If a parent is frustrated, be extremely empathetic.
          If someone asks about other topics unrelated to CMS Store or City Montessori School, politely steer them back to CMS Store operations.`
      });

      // Format history to match Gemini SDK structure
      const chat = model.startChat({
        history: history.map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.parts }]
        }))
      });

      const result = await chat.sendMessage(userMessage);
      return result.response.text();
    } catch (error: any) {
      console.error('Error in Gemini chatbot assistant:', error.message);
      return 'I apologize, but I am currently facing technical difficulties. Please contact support@cmsstore.com or dial +91-522-2618888 for immediate help.';
    }
  }
}
