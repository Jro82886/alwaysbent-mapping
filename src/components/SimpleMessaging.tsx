import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: Date;
}

export const SimpleMessaging: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', user: 'Captain Mike', text: 'Great fishing at Block Island today!', timestamp: new Date(Date.now() - 3600000) },
    { id: '2', user: 'Sarah_Fisher', text: 'Anyone heading out tomorrow?', timestamp: new Date(Date.now() - 1800000) }
  ]);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    
    const message: Message = {
      id: Date.now().toString(),
      user: 'You',
      text: newMessage,
      timestamp: new Date()
    };
    
    setMessages([...messages, message]);
    setNewMessage('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Messages</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64 mb-4">
          <div className="space-y-2">
            {messages.map((message) => (
              <div key={message.id} className="p-2 bg-gray-50 rounded">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-sm">{message.user}</span>
                  <span className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm mt-1">{message.text}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <Button onClick={sendMessage}>Send</Button>
        </div>
      </CardContent>
    </Card>
  );
};