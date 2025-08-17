
import React from 'react';
import ChatInterface from './components/ChatInterface';

const App: React.FC = () => {
  return (
    <div className="font-sans antialiased">
      <main className="h-screen flex items-center justify-center p-4">
        <ChatInterface />
      </main>
    </div>
  );
};

export default App;