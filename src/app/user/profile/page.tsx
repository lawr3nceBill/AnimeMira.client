"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User, Bookmark, Play, Settings, Camera, Check, X,
  Eye, EyeOff, Lock, Mail, Pencil, Trash2,
} from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { useWatchlist } from "@/hooks/useWatchlist";

// ─── Types ─────────────────────────────────────────────────────────────────

type Tab = "profile" | "continue-watching" | "watchlist" | "settings";

interface ContinueWatchingEntry {
  id?: string;
  data_id?: string;
  episodeId: string;
  episodeNum: string;
  poster: string;
  title: string;
  leftAt: number;
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
}

// ─── Avatar component ──────────────────────────────────────────────────────

function Avatar({ src, username, size = 96 }: { src?: string | null; username: string; size?: number }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={username}
        width={size}
        height={size}
        className="rounded-full object-cover w-full h-full"
        unoptimized
      />
    );
  }
  return (
    <span
      className="text-[#ffbade] font-bold uppercase"
      style={{ fontSize: size * 0.4 }}
    >
      {username[0]}
    </span>
  );
}

// ─── Tab: Profile ──────────────────────────────────────────────────────────

function ProfileTab() {
  const { user, refreshUser } = useAuth();
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? "");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Sync form when user changes
  useEffect(() => {
    setUsername(user?.username ?? "");
    setEmail(user?.email ?? "");
    setAvatarUrl(user?.avatar ?? "");
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setError("Image must be under 2 MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarUrl(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, avatar: avatarUrl }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to save"); return; }
      await refreshUser();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-white text-lg font-semibold mb-6">Edit Profile</h2>

      {/* Avatar editor */}
      <div className="flex items-center gap-5 mb-8">
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full bg-[#ffbade]/20 flex items-center justify-center overflow-hidden ring-2 ring-white/10">
            <Avatar src={avatarUrl || user?.avatar} username={user?.username ?? "?"} size={80} />
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#ffbade] rounded-full flex items-center justify-center hover:bg-[#ffa8ce] transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-[#111]" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white/60 text-xs mb-1.5">Or paste an image URL</p>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="w-full px-3 py-2 bg-white/[0.06] text-white text-xs rounded-lg border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
          />
          {avatarUrl && (
            <button
              type="button"
              onClick={() => setAvatarUrl("")}
              className="mt-1.5 text-[11px] text-white/30 hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Remove avatar
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">Username</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              className="w-full pl-10 pr-4 py-3 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 transition-colors"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 transition-colors"
            />
          </div>
        </div>

        {/* Joined date (read-only) */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">Member since</label>
          <div className="px-4 py-3 bg-white/[0.03] text-white/40 text-sm rounded-xl border border-white/[0.06] cursor-not-allowed select-none">
            {formatDate(user?.createdAt)}
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-sm flex items-center gap-1.5">
            <X className="w-4 h-4" />{error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:opacity-60 text-[#111] font-semibold text-sm rounded-full transition-colors"
        >
          {saving ? (
            "Saving…"
          ) : success ? (
            <><Check className="w-4 h-4" />Saved!</>
          ) : (
            <><Pencil className="w-4 h-4" />Save changes</>
          )}
        </button>
      </form>
    </div>
  );
}

// ─── Tab: Continue Watching ────────────────────────────────────────────────

function ContinueWatchingTab() {
  const [entries, setEntries] = useState<ContinueWatchingEntry[]>([]);

  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("continueWatching") || "[]"
    ) as ContinueWatchingEntry[];
    setEntries(stored.filter((e) => e.leftAt > 0).reverse());
  }, []);

  const remove = (e: React.MouseEvent, dataId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const stored = JSON.parse(localStorage.getItem("continueWatching") || "[]") as ContinueWatchingEntry[];
    const updated = stored.filter((e) => e.data_id !== dataId);
    localStorage.setItem("continueWatching", JSON.stringify(updated));
    setEntries(updated.filter((e) => e.leftAt > 0).reverse());
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Play className="w-12 h-12 text-white/10" />
        <p className="text-white/40 text-sm">Nothing here yet. Start watching!</p>
        <Link href="/" className="mt-1 px-5 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full text-sm transition-colors">
          Browse Anime
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-white text-lg font-semibold mb-6">
        Continue Watching
        <span className="ml-2 text-sm font-normal text-white/30">{entries.length} anime</span>
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {entries.map((entry) => (
          <Link
            key={entry.data_id || entry.episodeId}
            href={`/anime/${entry.data_id}/watch?ep=${entry.episodeNum}`}
            className="group block"
          >
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden">
              <Image src={entry.poster} alt={entry.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-[#ffbade] flex items-center justify-center">
                  <Play className="w-4 h-4 text-[#111] fill-current ml-0.5" />
                </div>
              </div>
              <button
                onClick={(e) => { if (entry.data_id) remove(e, entry.data_id); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 z-10"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#ffbade] text-[#111] text-[10px] font-semibold rounded z-10">
                EP {entry.episodeNum}
              </div>
              <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 rounded text-[10px] font-semibold text-white z-10">
                {formatTime(entry.leftAt)}
              </div>
            </div>
            <p className="text-white/70 text-xs font-medium mt-1.5 line-clamp-2 group-hover:text-[#ffbade] transition-colors">
              {entry.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Watch List ───────────────────────────────────────────────────────

function WatchlistTab() {
  const { watchlist, loading, toggle } = useWatchlist();
  const [removing, setRemoving] = useState<string | null>(null);

  if (loading) {
    return <div className="py-20 text-center text-white/30 text-sm">Loading…</div>;
  }

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Bookmark className="w-12 h-12 text-white/10" />
        <p className="text-white/40 text-sm">Your watch list is empty.</p>
        <Link href="/" className="mt-1 px-5 py-2 bg-[#ffbade] hover:bg-[#ffa8ce] text-[#111] font-medium rounded-full text-sm transition-colors">
          Browse Anime
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-white text-lg font-semibold mb-6">
        Watch List
        <span className="ml-2 text-sm font-normal text-white/30">{watchlist.length} anime</span>
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {watchlist.map((entry) => (
          <div key={entry.animeId} className="group relative flex flex-col">
            <Link href={`/anime/${entry.animeId}`} className="block">
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden">
                <Image src={entry.poster} alt={entry.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#ffbade] flex items-center justify-center">
                    <Play className="w-4 h-4 text-[#111] fill-current ml-0.5" />
                  </div>
                </div>
              </div>
            </Link>
            <div className="flex items-start justify-between gap-1 mt-1.5">
              <Link href={`/anime/${entry.animeId}`} className="text-white/70 text-xs font-medium line-clamp-2 hover:text-[#ffbade] transition-colors flex-1">
                {entry.title}
              </Link>
              <button
                onClick={async () => {
                  setRemoving(entry.animeId);
                  await toggle({ animeId: entry.animeId, title: entry.title, poster: entry.poster, type: entry.type, episodes: entry.episodes });
                  setRemoving(null);
                }}
                disabled={removing === entry.animeId}
                className="shrink-0 p-1 text-white/30 hover:text-red-400 transition-colors disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            {entry.type && <span className="text-white/30 text-[10px] mt-0.5">{entry.type}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Settings ─────────────────────────────────────────────────────────

function SettingsTab() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    if (next !== confirm) { setError("New passwords don't match"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to update"); return; }
      setSuccess(true);
      setCurrent(""); setNext(""); setConfirm("");
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-white text-lg font-semibold mb-6">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Current password */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">Current password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type={showCurrent ? "text" : "password"}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-3 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
            />
            <button type="button" onClick={() => setShowCurrent((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* New password */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">New password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type={showNext ? "text" : "password"}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
              minLength={6}
              placeholder="Min. 6 characters"
              className="w-full pl-10 pr-10 py-3 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
            />
            <button type="button" onClick={() => setShowNext((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
              {showNext ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm new password */}
        <div>
          <label className="block text-white/60 text-sm mb-1.5">Confirm new password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-3 bg-white/[0.06] text-white text-sm rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#ffbade]/50 placeholder-white/30 transition-colors"
            />
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-sm flex items-center gap-1.5">
            <X className="w-4 h-4" />{error}
          </p>
        )}
        {success && (
          <p className="text-green-400 text-sm flex items-center gap-1.5">
            <Check className="w-4 h-4" />Password updated successfully!
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#ffbade] hover:bg-[#ffa8ce] disabled:opacity-60 text-[#111] font-semibold text-sm rounded-full transition-colors"
        >
          {saving ? "Updating…" : "Update password"}
        </button>
      </form>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
  { key: "continue-watching", label: "Continue Watching", icon: <Play className="w-4 h-4" /> },
  { key: "watchlist", label: "Watch List", icon: <Bookmark className="w-4 h-4" /> },
  { key: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
];

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#201f31] pt-[70px] flex items-center justify-center">
        <div className="text-white/30 text-sm">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#201f31] pt-[70px]">
      <div className="max-w-[1400px] mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Left sidebar ── */}
          <aside className="lg:w-64 shrink-0">
            {/* User card */}
            <div className="bg-[#1a1929] border border-white/[0.08] rounded-2xl p-6 flex flex-col items-center text-center mb-4">
              <div className="w-20 h-20 rounded-full bg-[#ffbade]/20 flex items-center justify-center overflow-hidden ring-2 ring-white/10 mb-3">
                <Avatar src={user.avatar} username={user.username} size={80} />
              </div>
              <p className="text-white font-semibold text-base truncate w-full">{user.username}</p>
              <p className="text-white/40 text-xs truncate w-full mt-0.5">{user.email}</p>
              <div className="mt-3 pt-3 border-t border-white/[0.06] w-full">
                <p className="text-white/30 text-[11px]">Member since</p>
                <p className="text-white/60 text-xs mt-0.5">{formatDate(user.createdAt)}</p>
              </div>
            </div>

            {/* Nav tabs */}
            <nav className="bg-[#1a1929] border border-white/[0.08] rounded-2xl overflow-hidden">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm transition-colors text-left border-b border-white/[0.05] last:border-b-0 ${
                    activeTab === tab.key
                      ? "text-[#ffbade] bg-[#ffbade]/[0.06]"
                      : "text-white/60 hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {activeTab === tab.key && (
                    <div className="ml-auto w-1 h-4 rounded-full bg-[#ffbade]" />
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* ── Main content ── */}
          <main className="flex-1 min-w-0 bg-[#1a1929] border border-white/[0.08] rounded-2xl p-6 lg:p-8">
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "continue-watching" && <ContinueWatchingTab />}
            {activeTab === "watchlist" && <WatchlistTab />}
            {activeTab === "settings" && <SettingsTab />}
          </main>
        </div>
      </div>
    </div>
  );
}
