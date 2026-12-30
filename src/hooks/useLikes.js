import { useEffect, useState } from "react";
import { Analytics } from "../helpers/analytics";
import { isLiveSite } from "../helpers/site";

const LIKES_KEY = "portfolio_likes";
export const endpoint = import.meta.env.VITE_LIKES_ENDPOINT;
// Only the live site reads and writes real likes.
const likesDisabled = !isLiveSite;
// Dev-only toggle: set VITE_FAKE_LIKES=true in .env.local
const fakeLikes = import.meta.env.VITE_FAKE_LIKES === "true";
// Off the live site, the like prompt is hidden rather than shown not working.
export const likesAvailable = fakeLikes || !likesDisabled;

export function useLikeCount(postId) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    if (fakeLikes) {
      setCount(getStoredLikes()[postId] ? 1 : 0);
      return;
    }
    if (likesDisabled) {
      setCount(0);
      return;
    }
    if (!postId || !endpoint) return;
    fetch(`${endpoint}?postId=${encodeURIComponent(postId)}`)
      .then((r) => r.json())
      .then((data) => setCount(data.count ?? 0))
      .catch(() => setCount(0));
  }, [postId]);
  return count;
}

function getStoredLikes() {
  try {
    return JSON.parse(localStorage.getItem(LIKES_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function setStoredLike(postId, value) {
  const stored = getStoredLikes();
  if (value) {
    stored[postId] = true;
  } else {
    delete stored[postId];
  }
  localStorage.setItem(LIKES_KEY, JSON.stringify(stored));
}

export function useLikes(postId, visitorId) {
  const [liked, setLiked] = useState(() => !!getStoredLikes()[postId]);
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (fakeLikes) {
      setCount(getStoredLikes()[postId] ? 1 : 0);
      return;
    }
    if (likesDisabled) {
      setCount(0);
      return;
    }
    if (!postId || !endpoint) return;
    fetch(`${endpoint}?postId=${encodeURIComponent(postId)}`)
      .then((r) => r.json())
      .then((data) => setCount(data.count ?? 0))
      .catch(() => setCount(0));
  }, [postId]);

  const toggleFakeLike = (value) => {
    setLiked(value);
    setCount(value ? 1 : 0);
    setStoredLike(postId, value);
  };

  const handleLike = async () => {
    if (fakeLikes) return toggleFakeLike(true);
    if (likesDisabled) return;
    if (liked || loading || !visitorId || !endpoint) return;
    setLoading(true);
    setLiked(true);
    setCount((c) => (c ?? 0) + 1);
    setStoredLike(postId, true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, visitorId }),
      });
      if (!res.ok && res.status !== 409) throw new Error("failed");
      Analytics.track("post_liked", { postId, new_count: (count ?? 0) + 1 });
    } catch {
      setLiked(false);
      setCount((c) => Math.max(0, (c ?? 1) - 1));
      setStoredLike(postId, false);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlike = async () => {
    if (fakeLikes) return toggleFakeLike(false);
    if (likesDisabled) return;
    if (!liked || loading || !visitorId || !endpoint) return;
    setLoading(true);
    setLiked(false);
    setCount((c) => Math.max(0, (c ?? 1) - 1));
    setStoredLike(postId, false);
    try {
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, visitorId }),
      });
      if (!res.ok) throw new Error("failed");
      Analytics.track("post_unliked", {
        postId,
        new_count: Math.max(0, (count ?? 1) - 1),
      });
    } catch {
      setLiked(true);
      setCount((c) => (c ?? 0) + 1);
      setStoredLike(postId, true);
    } finally {
      setLoading(false);
    }
  };

  return { count, liked, loading, handleLike, handleUnlike };
}
