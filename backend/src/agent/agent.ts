import {
  createSupportTicket,
  getDataStats,
  getUsers,
  searchOrdersByDateRange
} from './tools.js';
import { ChatMessage } from '../types/index.js';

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

export async function runAgent(userMessage: string): Promise<AgentResult> {
  const normalized = userMessage.toLowerCase();
  const conversation: ChatMessage[] = [{ role: 'user', content: userMessage }];

  try {
    if (normalized.includes('stat')) {
      const stats = await getDataStats();
      const content = 'Here are the current database stats with sample users.';
      conversation.push({ role: 'assistant', content });
      return { messages: conversation, stats };
    }

    if (normalized.includes('user')) {
      const users = await getUsers();
      const content = `Found ${users.length} users with their order stats.`;
      conversation.push({ role: 'assistant', content });
      return { messages: conversation, data: users };
    }

    if (normalized.includes('order')) {
      let start: string | undefined;
      let end: string | undefined;

      const explicitDates = userMessage.match(/(\d{4}-\d{2}-\d{2})/g);
      if (explicitDates && explicitDates.length >= 2) {
        [start, end] = [explicitDates[0], explicitDates[1]];
      } else {
        const relative = getDateRangeFromRelative(userMessage);
        if (relative) {
          start = relative.start;
          end = relative.end;
        }
      }

      if (!start || !end) {
        const content = 'Please specify a date range like 2024-01-01 to 2024-02-01 or say "last 2 weeks".';
        conversation.push({ role: 'assistant', content });
        return { messages: conversation };
      }

      console.log('Searching orders between', start, end);
      const result = await searchOrdersByDateRange(start, end);
      const content = `Between ${start} and ${end}, we found ${result.totalOrders} orders with total revenue of $${result.totalRevenue.toFixed(
        2
      )}.`;
      conversation.push({ role: 'assistant', content });
      return { messages: conversation, data: result.orders, stats: { totalOrders: result.totalOrders, totalRevenue: result.totalRevenue } };
    }

    if (normalized.includes('ticket') || normalized.includes('bug') || normalized.includes('issue')) {
      const subject = `Support ticket from chat (${new Date().toISOString()})`;
      const ticket = createSupportTicket(subject, userMessage);
      const content = `Created a Jira ticket ${ticket.id} with status ${ticket.status}.`;
      conversation.push({ role: 'assistant', content });
      return { messages: conversation, ticket };
    }

    const fallback =
      'I can help with database stats, users, orders in a date range, or creating support tickets. Please provide more details.';
    conversation.push({ role: 'assistant', content: fallback });
    return { messages: conversation };
  } catch (error) {
    console.error('Agent error', error);
    conversation.push({ role: 'assistant', content: 'Something went wrong while processing your request.' });
    return { messages: conversation };
  }
}
