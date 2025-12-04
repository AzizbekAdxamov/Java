import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="chat-layout">
      <div>
        <h1>Welcome to Data Insights Chat</h1>
        <p className="small-text">
          Start chatting with your data to get quick answers about orders, customers, and support tickets.
        </p>
      </div>
      <Link href="/chat" className="button" style={{ width: 'fit-content' }}>
        Go to Chat
      </Link>
    </div>
  );
}
