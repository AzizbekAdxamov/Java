'use client';

import React, { useMemo, useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { DataTable } from './DataTable';
import { StatsCard } from './StatsCard';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type AgentResponse = {
  messages: Message[];
  data?: any[];
  stats?: any;
  ticket?: any;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export function ChatWindow() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Ask me about data stats, list of users, orders within a date range (e.g., last 2 weeks), or create a support ticket.'
    }
  ]);
  const [data, setData] = useState<any[] | undefined>(undefined);
  const [stats, setStats] = useState<any | undefined>(undefined);
  const [ticket, setTicket] = useState<any | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { role: 'user', content: input.trim() };
    setHistory((prev) => [...prev, userMessage]);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      const result: AgentResponse = await res.json();
      setHistory((prev) => [...prev, ...(result.messages || []).filter((m) => m.role === 'assistant')]);
      setData(Array.isArray(result.data) ? result.data : undefined);
      setStats(result.stats);
      setTicket(result.ticket);
    } catch (err) {
      console.error(err);
      setError('Failed to reach the agent. Please try again.');
    } finally {
      setLoading(false);
      setInput('');
    }
  };

  const statCards = useMemo(() => {
    if (!stats) return null;
    if (Array.isArray(stats.tables)) {
      return stats.tables.map((table: any) => (
        <StatsCard key={table.name} label={table.name} value={table.rowCount} hint="Rows" />
      ));
    }
    return Object.keys(stats).map((key) => (
      <StatsCard key={key} label={key} value={stats[key]} />
    ));
  }, [stats]);

  return (
    <div className="chat-layout">
      <div className="chat-window">
        {history.map((msg, idx) => (
          <MessageBubble key={idx} role={msg.role} content={msg.content} />
        ))}
        {loading && <MessageBubble role="assistant" content="Thinking..." />}
        {error && <div className="ticket">{error}</div>}
      </div>

      <div className="input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about data stats, users, orders between dates, or raise a ticket"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <button className="button" onClick={handleSend} disabled={loading}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>

      {stats && (
        <div>
          <h3>Insights</h3>
          <div className="cards">{statCards}</div>
        </div>
      )}

      {data && data.length > 0 && <DataTable data={data} title="Data" />}

      {ticket && (
        <div className="ticket">
          <strong>Support ticket created:</strong> {ticket.id}
          <div className="small-text">Subject: {ticket.subject}</div>
          <div className="small-text">Status: {ticket.status}</div>
        </div>
      )}
    </div>
  );
}
