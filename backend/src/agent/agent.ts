import {
  createSupportTicket,
  getDataStats,
  getUsers,
  searchOrdersByDateRange
} from './tools.js';

import { ChatMessage } from '../types/index.js';
import Groq from "groq-sdk";

// =======================
//   GROQ AI SETUP
// =======================
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// AI chaqiruvchi funksiya
async function callGroq(prompt: string): Promise<string> {
  try {
    const response = await groq.chat.completions.create({
  model: "llama-3.3-70b-versatile",
  messages: [
    {
      role: "system",
      content: `
Sen Data Insights App ichida ishlaydigan aqlli yordamchi botsan.
Har doim O'zbek tilida javob ber.
Izohlarni sodda, aniq, tushunarli qilib ber.
Agar foydalanuvchi chalkash gap yozsa, muloyim tushuntirib ber.
Agar iloji bo'lsa misollar bilan tushuntir.
`
    },
    { role: "user", content: prompt }
  ]
});


    return response.choices[0].message.content ?? "";
  } catch (err) {
    console.error("Groq API xatosi:", err);
    return "AI bilan bog‘lanishda muammo bo‘ldi. Keyinroq qayta urinib ko‘ring.";
  }
}


// =======================
//   RELATIVE DATE PARSER
// =======================

interface AgentResult {
  messages: ChatMessage[];
  data?: unknown;
  stats?: unknown;
  ticket?: unknown;
}

const DATE_RANGE_REGEX = /(last|past)\s+(\d+)\s+(day|days|week|weeks|month|months)/i;

function getDateRangeFromRelative(text: string) {
  const match = text.match(DATE_RANGE_REGEX);
  if (!match) return null;

  const value = parseInt(match[2], 10);
  const unit = match[3].toLowerCase();

  const end = new Date();
  const start = new Date(end);

  if (unit.startsWith('day')) {
    start.setDate(end.getDate() - value);
  } else if (unit.startsWith('week')) {
    start.setDate(end.getDate() - value * 7);
  } else if (unit.startsWith('month')) {
    start.setMonth(end.getMonth() - value);
  }

  return { start: start.toISOString(), end: end.toISOString() };
}


// =======================
//     MAIN AGENT LOGIC
// =======================

export async function runAgent(userMessage: string): Promise<AgentResult> {
  const normalized = userMessage.toLowerCase();
  const conversation: ChatMessage[] = [
    { role: 'user', content: userMessage }
  ];

  try {
    // =========================
    //       STATS
    // =========================
    if (normalized.includes('stat')) {
      const stats = await getDataStats();
      conversation.push({
        role: 'assistant',
        content: "Mana joriy ma'lumotlar bazasi statistikasi:"
      });

      return { messages: conversation, stats };
    }

    // =========================
    //        USERS
    // =========================
    if (normalized.includes('user')) {
      const users = await getUsers();
      conversation.push({
        role: 'assistant',
        content: `Umumiy ${users.length} ta foydalanuvchi topildi.`
      });

      return { messages: conversation, data: users };
    }

    // =========================
    //       ORDERS
    // =========================
    if (normalized.includes('order')) {
      let start: string | undefined;
      let end: string | undefined;

      // Explicit dates: 2024-01-01 2024-02-01
      const explicit = userMessage.match(/(\d{4}-\d{2}-\d{2})/g);
      if (explicit && explicit.length >= 2) {
        start = explicit[0];
        end = explicit[1];
      } else {
        // "last 2 weeks"
        const relative = getDateRangeFromRelative(userMessage);
        if (relative) {
          start = relative.start;
          end = relative.end;
        }
      }

      if (!start || !end) {
        conversation.push({
          role: 'assistant',
          content: "Iltimos, sanani shunday formatda yuboring: 2024-01-01 dan 2024-02-01 gacha yoki 'last 2 weeks'."
        });
        return { messages: conversation };
      }

      console.log("Orderlarni qidiryapman:", start, end);
      const result = await searchOrdersByDateRange(start, end);

      conversation.push({
        role: 'assistant',
        content: `📊 ${start} — ${end} oralig‘ida ${result.totalOrders} ta buyurtma topildi. Umumiy daromad: $${result.totalRevenue.toFixed(2)}`
      });

      return {
        messages: conversation,
        data: result.orders,
        stats: {
          totalOrders: result.totalOrders,
          totalRevenue: result.totalRevenue
        }
      };
    }

    // =========================
    //     SUPPORT TICKET
    // =========================
    if (
      normalized.includes('ticket') ||
      normalized.includes('bug') ||
      normalized.includes('issue')
    ) {
      const subject = `Chat orqali yuborilgan support ticket (${new Date().toISOString()})`;
      const ticket = createSupportTicket(subject, userMessage);

      conversation.push({
        role: 'assistant',
        content: `📝 Ticket yaratildi: ${ticket.id} (holati: ${ticket.status}).`
      });

      return { messages: conversation, ticket };
    }

    // =========================
    //    AI FALLBACK MODE
    // =========================
    const aiResponse = await callGroq(userMessage);
    conversation.push({
      role: "assistant",
      content: aiResponse
    });

    return { messages: conversation };

  } catch (err) {
    console.error("Agent error:", err);

    conversation.push({
      role: 'assistant',
      content: "So'rovni qayta ishlashda xatolik yuz berdi."
    });

    return { messages: conversation };
  }
}
