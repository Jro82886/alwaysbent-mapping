import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle, Share2, Camera, Fish } from 'lucide-react';

interface SocialPost {
  id: string;
  author: string;
  content: string;
  timestamp: Date;
  likes: number;
  comments: number;
  location?: string;
  species?: string;
  weight?: number;
}

export const SocialSharing: React.FC = () => {
  const [posts, setPosts] = useState<SocialPost[]>([
    {
      id: '1',
      author: 'Captain Mike',
      content: 'Great day on the water! Caught a beautiful striped bass using the new hotspot predictions.',
      timestamp: new Date(Date.now() - 3600000),
      likes: 12,
      comments: 4,
      location: 'Montauk Point',
      species: 'Striped Bass',
      weight: 8.5
    }
  ]);
  
  const [newPost, setNewPost] = useState('');

  const addPost = () => {
    if (!newPost.trim()) return;
    
    const post: SocialPost = {
      id: Date.now().toString(),
      author: 'You',
      content: newPost,
      timestamp: new Date(),
      likes: 0,
      comments: 0
    };

    setPosts([post, ...posts]);
    setNewPost('');
  };

  const likePost = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          Fishing Community
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Share your fishing experience..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            rows={3}
          />
          <div className="flex gap-2">
            <Button onClick={addPost} className="flex-1">
              Share Post
            </Button>
            <Button variant="outline" size="icon">
              <Camera className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-4 max-h-80 overflow-y-auto">
          {posts.map(post => (
            <div key={post.id} className="p-4 border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>{post.author[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{post.author}</p>
                  <p className="text-xs text-gray-500">
                    {post.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
              
              <p className="mb-3">{post.content}</p>
              
              {(post.species || post.location) && (
                <div className="flex gap-2 mb-3">
                  {post.species && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Fish className="w-3 h-3" />
                      {post.species} {post.weight && `(${post.weight} lbs)`}
                    </Badge>
                  )}
                  {post.location && (
                    <Badge variant="outline">{post.location}</Badge>
                  )}
                </div>
              )}
              
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => likePost(post.id)}
                  className="flex items-center gap-1"
                >
                  <Heart className="w-4 h-4" />
                  {post.likes}
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  {post.comments}
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SocialSharing;