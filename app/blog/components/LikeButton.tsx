"use client";

import { useEffect, useState } from "react";
import { ThumbsUp } from "lucide-react";
import { useBlogLikes } from "@app/hooks/useBlogLikes";

interface LikeButtonProps {
  blogId: string;
  initialLikes: number;
  className?: string;
  iconSize?: number;
}

export function LikeButton({ 
  blogId, 
  initialLikes,
  className = "",
  iconSize = 14 
}: LikeButtonProps) {
  const { isLiking, handleLike } = useBlogLikes();
  const [likes, setLikes] = useState<number>(initialLikes || 0);
  const [hasLiked, setHasLiked] = useState<boolean>(false);

  useEffect(() => {
    setLikes(initialLikes || 0);
    try {
      setHasLiked(localStorage.getItem(`blog_liked_${blogId}`) === "1");
    } catch {
      setHasLiked(false);
    }
  }, [blogId, initialLikes]);

  const onLikeClick = async () => {
    if (isLiking || hasLiked) return;
    setHasLiked(true);
    setLikes((prev) => prev + 1);
    const updated = await handleLike(blogId);
    if (typeof updated === "number") {
      setLikes(updated);
      try {
        localStorage.setItem(`blog_liked_${blogId}`, "1");
      } catch {}
    } else {
      setHasLiked(false);
      setLikes((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <button
      type="button"
      className={`flex items-center transition-colors disabled:opacity-70 ${
        hasLiked
          ? "text-[#e6b450] cursor-default"
          : "light-accent dark:dark-text-accent hover:text-rose-600 cursor-pointer"
      } ${className}`}
      onClick={onLikeClick}
      disabled={isLiking || hasLiked}
      aria-pressed={hasLiked}
      title={hasLiked ? "You liked this post" : "Like this post"}
    >
      <ThumbsUp
        size={iconSize}
        className={`mr-1 ${hasLiked ? "fill-current" : ""} ${isLiking ? "animate-pulse" : ""}`}
      />
      <span>{likes}</span>
    </button>
  );
}
