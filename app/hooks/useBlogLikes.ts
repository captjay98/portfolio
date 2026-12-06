import { useState } from 'react';
import { blogService } from '@app/services/blogService';
import { toast } from 'sonner';

export function useBlogLikes() {
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async (blogId: string): Promise<number | null> => {
    setIsLiking(true);
    try {
      const updatedLikes = await blogService.toggleLike(blogId);
      toast.success('Thanks for liking!');
      return typeof updatedLikes === 'number' ? updatedLikes : null;
    } catch (error) {
      toast.error('Failed to like post');
      console.error('Error liking post:', error);
      return null;
    } finally {
      setIsLiking(false);
    }
  };

  return {
    isLiking,
    handleLike
  };
}
