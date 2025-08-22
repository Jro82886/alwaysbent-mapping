import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, MessageCircle, Send } from 'lucide-react';

interface MembersPanelProps {
  currentUser: any;
}

const MembersPanel: React.FC<MembersPanelProps> = ({ currentUser }) => {
  const [members, setMembers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  useEffect(() => {
    // Load members and messages from localStorage
    const storedMembers = localStorage.getItem('fishingMembers') || '[]';
    const storedMessages = localStorage.getItem('fishingMessages') || '[]';
    setMembers(JSON.parse(storedMembers));
    setMessages(JSON.parse(storedMessages));

    // Add current user to members if not exists
    if (currentUser) {
      const membersList = JSON.parse(storedMembers);
      if (!membersList.find((m: any) => m.id === currentUser.id)) {
        membersList.push(currentUser);
        localStorage.setItem('fishingMembers', JSON.stringify(membersList));
        setMembers(membersList);
      }
    }
  }, [currentUser]);

  const sendMessage = () => {
    if (!newMessage.trim() || !currentUser) return;

    const message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      recipientId: selectedMember || 'all',
      content: newMessage,
      timestamp: new Date().toISOString(),
      isGroup: !selectedMember
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    localStorage.setItem('fishingMessages', JSON.stringify(updatedMessages));
    setNewMessage('');
  };

  const getFilteredMessages = () => {
    if (!selectedMember) {
      // Group messages
      return messages.filter(m => m.isGroup);
    } else {
      // Direct messages
      return messages.filter(m => 
        (m.senderId === currentUser?.id && m.recipientId === selectedMember) ||
        (m.senderId === selectedMember && m.recipientId === currentUser?.id)
      );
    }
  };

  return (
    <Card className="bg-slate-800 text-white border-slate-700 w-80">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="w-4 h-4" />
          Members ({members.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <Button
            onClick={() => setSelectedMember(null)}
            size="sm"
            variant={!selectedMember ? "default" : "ghost"}
            className="w-full text-xs justify-start"
          >
            <MessageCircle className="w-3 h-3 mr-2" />
            Group Chat
          </Button>
          
          <ScrollArea className="h-24">
            {members.map(member => (
              <Button
                key={member.id}
                onClick={() => setSelectedMember(member.id)}
                size="sm"
                variant={selectedMember === member.id ? "default" : "ghost"}
                className="w-full text-xs justify-start mb-1"
              >
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                {member.name}
              </Button>
            ))}
          </ScrollArea>
        </div>

        <div className="border-t border-slate-700 pt-2">
          <div className="text-xs text-slate-400 mb-2">
            {selectedMember ? 
              `Chat with ${members.find(m => m.id === selectedMember)?.name}` : 
              'Group Chat'
            }
          </div>
          
          <ScrollArea className="h-32 mb-2 p-2 bg-slate-900 rounded">
            {getFilteredMessages().map(msg => (
              <div key={msg.id} className="text-xs mb-2">
                <div className="font-medium text-cyan-400">
                  {msg.senderName}
                </div>
                <div className="text-slate-300">{msg.content}</div>
                <div className="text-slate-500 text-xs">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </ScrollArea>

          <div className="flex gap-2">
            <Input
              placeholder="Type message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              className="h-8 text-xs flex-1"
            />
            <Button onClick={sendMessage} size="sm" className="px-2">
              <Send className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MembersPanel;