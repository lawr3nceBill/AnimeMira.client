"use client";

import { useState, useEffect, useRef, FormEvent, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageSquare, Send, Trash2, LogIn, Loader2,
  ThumbsUp, ThumbsDown, CornerDownRight,
} from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Comment {
  _id: string;
  parentId?: string;
  userId: string;
  username: string;
  avatar?: string;
  text: string;
  thumbsUp: string[];
  thumbsDown: string[];
  createdAt: string;
}

interface CommentsProps {
  animeId: string;
  episode: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Avatar({ src, username, size = 8 }: { src?: string; username: string; size?: number }) {
  const px = size * 4;
  if (src) {
    return (
      <Image
        src={src}
        alt={username}
        width={px}
        height={px}
        className={`rounded-full object-cover shrink-0`}
        style={{ width: px, height: px }}
        unoptimized
      />
    );
  }
  return (
    <div
      className="rounded-full bg-[#ffbade]/20 flex items-center justify-center shrink-0"
      style={{ width: px, height: px }}
    >
      <span className="text-[#ffbade] font-bold uppercase" style={{ fontSize: px * 0.4 }}>
        {username[0]}
      </span>
    </div>
  );
}

// ─── Compose box ─────────────────────────────────────────────────────────────

function ComposeBox({
  placeholder,
  onSubmit,
  onCancel,
  autoFocus = false,
}: {
  placeholder: string;
  onSubmit: (text: string) => Promise<void>;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(text.trim());
      setText("");
      if (ref.current) ref.current.style.height = "auto";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 min-w-0">
      <div className="relative">
        <textarea
          ref={ref}
          value={text}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as FormEvent);
            }
          }}
          placeholder={placeholder}
          rows={1}
          maxLength={1000}
          className="w-full px-4 py-2.5 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/40 placeholder-white/30 transition-colors resize-none overflow-hidden"
        />
      </div>
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-white/30 hover:text-white/60 text-xs transition-colors"
            >
              Cancel
            </button>
          )}
          {error && <p className="text-red-400 text-xs">{error}</p>}
          {!error && <p className="text-white/20 text-xs">{text.length}/1000</p>}
        </div>
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:opacity-40 disabled:cursor-not-allowed text-[#111] text-xs font-semibold rounded-full transition-colors"
        >
          {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          Post
        </button>
      </div>
    </form>
  );
}

// ─── Reaction buttons ─────────────────────────────────────────────────────────

function Reactions({
  comment,
  userId,
  onReact,
}: {
  comment: Comment;
  userId?: string;
  onReact: (commentId: string, type: "up" | "down") => void;
}) {
  const upCount = comment.thumbsUp?.length ?? 0;
  const downCount = comment.thumbsDown?.length ?? 0;
  const didUp = userId ? (comment.thumbsUp ?? []).includes(userId) : false;
  const didDown = userId ? (comment.thumbsDown ?? []).includes(userId) : false;

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => userId && onReact(comment._id, "up")}
        disabled={!userId}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${
          didUp
            ? "text-[#ffbade] bg-[#ffbade]/10 drop-shadow-[0_0_6px_rgba(255,186,222,0.6)]"
            : "text-white/30 hover:text-white/60 hover:bg-white/[0.05] disabled:cursor-default"
        }`}
        title={userId ? (didUp ? "Remove thumbs up" : "Thumbs up") : "Sign in to react"}
      >
        <ThumbsUp className={`w-3.5 h-3.5 ${didUp ? "fill-[#ffbade]" : ""}`} />
        {upCount > 0 && <span>{upCount}</span>}
      </button>

      <button
        onClick={() => userId && onReact(comment._id, "down")}
        disabled={!userId}
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all ${
          didDown
            ? "text-[#a78bfa] bg-[#a78bfa]/10 drop-shadow-[0_0_6px_rgba(167,139,250,0.6)]"
            : "text-white/30 hover:text-white/60 hover:bg-white/[0.05] disabled:cursor-default"
        }`}
        title={userId ? (didDown ? "Remove thumbs down" : "Thumbs down") : "Sign in to react"}
      >
        <ThumbsDown className={`w-3.5 h-3.5 ${didDown ? "fill-[#a78bfa]" : ""}`} />
        {downCount > 0 && <span>{downCount}</span>}
      </button>
    </div>
  );
}

// ─── Single comment item ──────────────────────────────────────────────────────

function CommentItem({
  comment,
  replies,
  userId,
  onReact,
  onDelete,
  onReply,
  isReply = false,
}: {
  comment: Comment;
  replies?: Comment[];
  userId?: string;
  onReact: (commentId: string, type: "up" | "down") => void;
  onDelete: (commentId: string) => void;
  onReply: (parentId: string, text: string) => Promise<void>;
  isReply?: boolean;
}) {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
  };

  return (
    <div className={isReply ? "" : "py-4"}>
      <div className="flex gap-3">
        <Avatar src={comment.avatar} username={comment.username} size={isReply ? 6 : 8} />

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-white text-xs font-semibold">{comment.username}</span>
            <span className="text-white/30 text-[11px]">{timeAgo(comment.createdAt)}</span>
          </div>

          {/* Text */}
          <p className="text-white/70 text-sm mt-1 leading-relaxed break-words whitespace-pre-wrap">
            {comment.text}
          </p>

          {/* Actions row */}
          <div className="flex items-center gap-1 mt-2">
            <Reactions comment={comment} userId={userId} onReact={onReact} />

            {/* Reply button (only on top-level) */}
            {!isReply && userId && (
              <button
                onClick={() => setShowReplyBox((v) => !v)}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-white/30 hover:text-white/60 hover:bg-white/[0.05] transition-colors"
              >
                <CornerDownRight className="w-3.5 h-3.5" />
                Reply
                {replies && replies.length > 0 && !showReplyBox && (
                  <span className="text-[#ffbade]/60 ml-0.5">{replies.length}</span>
                )}
              </button>
            )}

            {/* Delete */}
            {userId === comment.userId && (
              <button
                onClick={() => handleDelete(comment._id)}
                disabled={deletingId === comment._id}
                className="ml-1 p-1 text-white/20 hover:text-red-400 transition-colors disabled:opacity-40"
                title="Delete"
              >
                {deletingId === comment._id
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : <Trash2 className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* Reply compose */}
          {showReplyBox && (
            <div className="flex gap-2 mt-3">
              {userId && <Avatar src={undefined} username={userId} size={6} />}
              <ComposeBox
                placeholder="Write a reply… (Enter to send)"
                autoFocus
                onCancel={() => setShowReplyBox(false)}
                onSubmit={async (text) => {
                  await onReply(comment._id, text);
                  setShowReplyBox(false);
                }}
              />
            </div>
          )}

          {/* Replies */}
          {replies && replies.length > 0 && (
            <div className="mt-3 pl-3 border-l border-white/[0.06] space-y-3">
              {replies.map((reply) => (
                <CommentItem
                  key={reply._id}
                  comment={reply}
                  userId={userId}
                  onReact={onReact}
                  onDelete={onDelete}
                  onReply={onReply}
                  isReply
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Comments component ─────────────────────────────────────────────────

export default function Comments({ animeId, episode }: CommentsProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setComments([]);
    fetch(`/api/comments?animeId=${encodeURIComponent(animeId)}&episode=${encodeURIComponent(episode)}`)
      .then((r) => r.json())
      .then((data) => setComments(data.comments ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [animeId, episode]);

  // Separate top-level from replies
  const topLevel = comments.filter((c) => !c.parentId);
  const repliesMap = comments.reduce<Record<string, Comment[]>>((acc, c) => {
    if (c.parentId) {
      acc[c.parentId] = [...(acc[c.parentId] ?? []), c];
    }
    return acc;
  }, {});

  const handlePost = useCallback(async (text: string) => {
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ animeId, episode, text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to post");
    setComments((prev) => [...prev, data.comment]);
  }, [animeId, episode]);

  const handleReply = useCallback(async (parentId: string, text: string) => {
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ animeId, episode, text, parentId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to post");
    setComments((prev) => [...prev, data.comment]);
  }, [animeId, episode]);

  const handleReact = useCallback(async (commentId: string, type: "up" | "down") => {
    const res = await fetch(`/api/comments/${commentId}/react`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setComments((prev) =>
      prev.map((c) =>
        c._id === commentId
          ? { ...c, thumbsUp: data.thumbsUp, thumbsDown: data.thumbsDown }
          : c
      )
    );
  }, []);

  const handleDelete = useCallback(async (commentId: string) => {
    const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
    if (res.ok) {
      // Remove comment and its replies
      setComments((prev) => prev.filter((c) => c._id !== commentId && c.parentId !== commentId));
    }
  }, []);

  const totalCount = comments.length;

  return (
    <div className="mt-6 bg-[#2b2a3e] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-[#ffbade]" />
        <h3 className="text-white font-semibold text-sm">
          Comments
          {totalCount > 0 && (
            <span className="ml-2 text-white/30 font-normal text-xs">{totalCount}</span>
          )}
        </h3>
      </div>

      {/* Input area */}
      <div className="px-5 py-4 border-b border-white/[0.06]">
        {user ? (
          <div className="flex gap-3">
            <Avatar src={user.avatar} username={user.username} />
            <ComposeBox
              placeholder={`Comment on Episode ${episode}… (Enter to send)`}
              onSubmit={handlePost}
            />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 py-1">
            <p className="text-white/40 text-sm">Sign in to join the conversation.</p>
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-4 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] text-xs font-semibold rounded-full transition-colors shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </Link>
          </div>
        )}
      </div>

      {/* Comments list */}
      <div className="px-5 divide-y divide-white/[0.04]">
        {loading ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-white/30" />
          </div>
        ) : topLevel.length === 0 ? (
          <div className="py-8 text-center text-white/30 text-sm">
            No comments yet. Be the first!
          </div>
        ) : (
          topLevel.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              replies={repliesMap[comment._id]}
              userId={user?.id}
              onReact={handleReact}
              onDelete={handleDelete}
              onReply={handleReply}
            />
          ))
        )}
      </div>
    </div>
  );
}
