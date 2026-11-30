import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Search,
  Settings,
  MailPlus,
  Send,
  Video,
  Image,
  Heart,
  ArrowLeft,
  Info,
  X,
  ExternalLink,
  Check,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import AppLayout from "../layout/AppLayout";
import "./Chat.css";

const socketUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

function avatarFor(user) {
  return user?.avatar || "/default-avatar.svg";
}

function formatMessageTime(date) {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const diffHours = (now - d) / (1000 * 60 * 60);

  if (diffHours < 24 && d.getDate() === now.getDate()) {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(d);
}

function sortConversations(items) {
  return [...items].sort((a, b) => {
    const aTime = new Date(a.messages?.[0]?.createdAt || a.createdAt).getTime();
    const bTime = new Date(b.messages?.[0]?.createdAt || b.createdAt).getTime();
    return bTime - aTime;
  });
}

function getConversationPeerId(conversation, currentUserId) {
  return conversation.participants?.find(
    (participant) => participant.userId !== currentUserId
  )?.userId;
}

function uniqueConversations(items, currentUserId) {
  const seen = new Set();
  return sortConversations(items).filter((conversation) => {
    const peerId = getConversationPeerId(conversation, currentUserId);
    if (!peerId || seen.has(peerId)) return false;
    seen.add(peerId);
    return true;
  });
}

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalResults, setModalResults] = useState([]);

  const socketRef = useRef(null);
  const activeConversationRef = useRef(null);
  const conversationsRef = useRef([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Load suggested users on mount
  useEffect(() => {
    async function loadSuggested() {
      try {
        const res = await api.get("/users/search?q=");
        const filtered = (res.data || []).filter((u) => u.id !== user?.id);
        setSuggestedUsers(filtered);
      } catch {}
    }
    loadSuggested();
  }, [user?.id]);

  const activeUser = useMemo(
    () =>
      activeConversation?.participants?.find(
        (participant) => participant.userId !== user?.id
      )?.user,
    [activeConversation, user?.id]
  );

  const startConversation = useCallback(
    async (targetUserId, currentInbox) => {
      setError("");
      try {
        const res = await api.post("/conversations", { userId: targetUserId });
        const conversation = res.data;
        const baseInbox = currentInbox || conversationsRef.current;
        const conversationPeerId = getConversationPeerId(
          conversation,
          user?.id
        );

        const nextInbox = uniqueConversations(
          [
            conversation,
            ...baseInbox.filter((item) => {
              const itemPeerId = getConversationPeerId(item, user?.id);
              return (
                item.id !== conversation.id && itemPeerId !== conversationPeerId
              );
            }),
          ],
          user?.id
        );

        setConversations(nextInbox);
        setActiveConversation(conversation);
        setSearchTerm("");
        setSearchResults([]);
        setShowNewMessageModal(false);
        return conversation;
      } catch (err) {
        setError("Failed to create conversation");
      }
    },
    [user?.id]
  );

  useEffect(() => {
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;

    socket.on("chat-message", (message) => {
      setConversations((current) =>
        uniqueConversations(
          current.map((conversation) =>
            conversation.id === message.conversationId
              ? { ...conversation, messages: [message] }
              : conversation
          ),
          user?.id
        )
      );

      if (activeConversationRef.current?.id === message.conversationId) {
        setMessages((current) =>
          current.some((item) => item.id === message.id)
            ? current
            : [...current, message]
        );
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;
    async function loadInbox() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/conversations");
        const inbox = uniqueConversations(res.data || [], user?.id);
        if (cancelled) return;

        setConversations(inbox);
        if (userId) {
          await startConversation(userId, inbox);
          return;
        }
        if (window.innerWidth > 768 && inbox.length > 0) {
          setActiveConversation(inbox[0]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load chats");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInbox();
    return () => {
      cancelled = true;
    };
  }, [startConversation, user?.id, userId]);

  useEffect(() => {
    if (!activeConversation?.id) return;

    const socket = socketRef.current;
    socket?.emit("join-conversation", activeConversation.id);

    let cancelled = false;
    async function loadMessages() {
      setMessagesLoading(true);
      setError("");
      try {
        const res = await api.get(`/messages/${activeConversation.id}`);
        if (!cancelled) setMessages(res.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load messages");
        }
      } finally {
        if (!cancelled) setMessagesLoading(false);
      }
    }

    loadMessages();
    return () => {
      cancelled = true;
      socket?.emit("leave-conversation", activeConversation.id);
    };
  }, [activeConversation?.id]);

  async function searchUsers(q, target = "inbox") {
    const query = q.trim();
    if (!query) {
      if (target === "modal") setModalResults(suggestedUsers);
      else setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
      const filtered = (res.data || []).filter((item) => item.id !== user?.id);
      if (target === "modal") setModalResults(filtered);
      else setSearchResults(filtered);
    } catch {
      if (target === "modal") setModalResults(suggestedUsers);
      else setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  function pushLastMessage(message) {
    setConversations((current) =>
      uniqueConversations(
        current.map((conversation) =>
          conversation.id === message.conversationId
            ? { ...conversation, messages: [message] }
            : conversation
        ),
        user?.id
      )
    );
  }

  async function sendMessage(overrideText) {
    const cleanText = (overrideText ?? text).trim();
    if (!cleanText || !activeConversation || sending) return;

    setSending(true);
    if (!overrideText) setText("");
    setError("");

    try {
      const res = await api.post("/messages", {
        text: cleanText,
        conversationId: activeConversation.id,
      });
      const message = res.data;
      setMessages((current) => [...current, message]);
      pushLastMessage(message);
      socketRef.current?.emit("chat-message", message);
    } catch (err) {
      if (!overrideText) setText(cleanText);
      setError(err.response?.data?.message || "Send failed");
    } finally {
      setSending(false);
    }
  }

  // Quick Zoom meeting invite inside Chat
  async function sendZoomInvite() {
    if (!activeConversation) return;
    const zoomLink = "https://zoom.us/start/videomeeting";
    const inviteMessage = `📹 Let's jump on a Zoom Meeting: ${zoomLink}`;
    sendMessage(inviteMessage);
  }

  function onComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <AppLayout>
      <div className="x-dm-shell">
        {/* ── LEFT PANE: INBOX LIST ── */}
        <aside
          className={`x-dm-inbox ${activeConversation ? "hidden-mobile" : ""}`}
        >
          {/* Header */}
          <div className="x-dm-header">
            <h1 className="x-dm-header-title">
              Inbox{" "}
              <span
                className="pl-serif-italic"
                style={{ color: "var(--pl-green-text)", fontSize: 22 }}
              >
                chat
              </span>
            </h1>
            <div className="x-dm-header-actions">
              <button
                className="x-dm-icon-btn"
                title="Settings"
                onClick={() => navigate("/profile/edit")}
              >
                <Settings size={19} />
              </button>
              <button
                className="x-dm-icon-btn"
                title="New message"
                onClick={() => {
                  setModalResults(suggestedUsers);
                  setShowNewMessageModal(true);
                }}
              >
                <MailPlus size={19} />
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="x-dm-search-wrap">
            <div className={`x-dm-search-box ${searchFocused ? "focused" : ""}`}>
              <Search size={16} color="var(--x-text-secondary)" />
              <input
                value={searchTerm}
                placeholder="Search conversations..."
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  searchUsers(e.target.value, "inbox");
                }}
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSearchResults([]);
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--x-text-secondary)",
                    cursor: "pointer",
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Search Results dropdown/list */}
          {searchResults.length > 0 && (
            <div style={{ borderBottom: "1px solid var(--x-border)" }}>
              <div
                style={{
                  padding: "8px 16px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--x-text-secondary)",
                  textTransform: "uppercase",
                }}
              >
                Search Results
              </div>
              {searchResults.map((person) => (
                <button
                  key={person.id}
                  className="x-dm-thread-item"
                  onClick={() => startConversation(person.id)}
                >
                  <img
                    src={avatarFor(person)}
                    alt=""
                    className="x-dm-avatar"
                  />
                  <div className="x-dm-thread-content">
                    <div className="x-dm-thread-name">
                      {person.fullName || person.username}
                    </div>
                    <div className="x-dm-thread-handle">@{person.username}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Conversation List */}
          <div className="x-dm-threads">
            {loading ? (
              <div style={{ padding: 24, textAlign: "center", color: "var(--x-text-secondary)" }}>
                Loading messages...
              </div>
            ) : conversations.length === 0 ? (
              /* When no messages exist yet, show suggested developers directly */
              <div style={{ padding: "16px" }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--x-text-secondary)",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    marginBottom: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Users size={14} /> Suggested Builders
                </div>
                {suggestedUsers.length === 0 ? (
                  <div style={{ fontSize: 13, color: "var(--x-text-secondary)", textAlign: "center", padding: 20 }}>
                    Click the compose button above to search users and send a message.
                  </div>
                ) : (
                  suggestedUsers.slice(0, 10).map((person) => (
                    <button
                      key={person.id}
                      className="x-dm-thread-item"
                      onClick={() => startConversation(person.id)}
                      style={{ borderRadius: 12, marginBottom: 2 }}
                    >
                      <img
                        src={avatarFor(person)}
                        alt=""
                        className="x-dm-avatar"
                      />
                      <div className="x-dm-thread-content">
                        <div className="x-dm-thread-name">
                          {person.fullName || person.username}
                        </div>
                        <div className="x-dm-thread-handle">@{person.username}</div>
                        {person.bio && (
                          <div
                            style={{
                              fontSize: 12,
                              color: "var(--x-text-secondary)",
                              marginTop: 2,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {person.bio}
                          </div>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : (
              conversations.map((c) => {
                const peer = c.participants?.find(
                  (p) => p.userId !== user?.id
                )?.user;
                const lastMsg = c.messages?.[0];
                const isActive = activeConversation?.id === c.id;

                return (
                  <button
                    key={c.id}
                    className={`x-dm-thread-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      setActiveConversation(c);
                      setShowDetails(false);
                    }}
                  >
                    <img
                      src={avatarFor(peer)}
                      alt=""
                      className="x-dm-avatar"
                    />
                    <div className="x-dm-thread-content">
                      <div className="x-dm-thread-meta">
                        <div className="x-dm-thread-names">
                          <span className="x-dm-thread-name">
                            {peer?.fullName || peer?.username || "User"}
                          </span>
                          <span className="x-dm-thread-handle">
                            @{peer?.username}
                          </span>
                        </div>
                        <time className="x-dm-thread-time">
                          {formatMessageTime(lastMsg?.createdAt || c.createdAt)}
                        </time>
                      </div>
                      <p className="x-dm-thread-snippet">
                        {lastMsg?.text || "Started conversation"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ── RIGHT PANE: ACTIVE CHAT VIEW ── */}
        <section
          className={`x-dm-main ${!activeConversation ? "hidden-mobile" : ""}`}
        >
          {activeConversation ? (
            <>
              {/* Header */}
              <div className="x-dm-active-header">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    className="x-dm-icon-btn mobile-only"
                    onClick={() => setActiveConversation(null)}
                    style={{ marginRight: -4 }}
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <Link
                    to={`/profile/${activeUser?.username}`}
                    className="x-dm-active-peer"
                  >
                    <img
                      src={avatarFor(activeUser)}
                      alt=""
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        objectFit: "cover",
                        background: "var(--x-search-bg)",
                      }}
                    />
                    <div>
                      <div className="x-dm-active-peer-name">
                        {activeUser?.fullName || activeUser?.username || "Developer"}
                      </div>
                      <div className="x-dm-active-peer-handle">
                        @{activeUser?.username}
                      </div>
                    </div>
                  </Link>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {/* DIRECT ZOOM CALL TRIGGER IN CHAT */}
                  <button
                    className="x-dm-icon-btn"
                    title="Send Zoom Meeting Invite"
                    onClick={sendZoomInvite}
                    style={{ color: "var(--x-blue)" }}
                  >
                    <Video size={19} />
                  </button>

                  <button
                    className="x-dm-icon-btn"
                    title="Conversation details"
                    onClick={() => setShowDetails((prev) => !prev)}
                  >
                    <Info size={18} />
                  </button>
                </div>
              </div>

              {/* Messages Body */}
              <div className="x-dm-messages-feed">
                {/* Intro Card */}
                <div className="x-dm-intro-card">
                  <img
                    src={avatarFor(activeUser)}
                    alt=""
                    className="x-dm-intro-avatar"
                  />
                  <h2 className="x-dm-intro-name">
                    {activeUser?.fullName || activeUser?.username}
                  </h2>
                  <div className="x-dm-intro-handle">@{activeUser?.username}</div>
                  {activeUser?.bio && (
                    <p className="x-dm-intro-bio">{activeUser.bio}</p>
                  )}
                  <Link
                    to={`/profile/${activeUser?.username}`}
                    style={{
                      padding: "6px 18px",
                      borderRadius: "9999px",
                      border: "1px solid var(--x-border)",
                      fontSize: 13,
                      fontWeight: 700,
                      color: "var(--x-text)",
                      textDecoration: "none",
                      background: "var(--x-bg)",
                    }}
                  >
                    View profile
                  </Link>
                </div>

                {/* Messages list */}
                {messagesLoading ? (
                  <div style={{ textAlign: "center", padding: 20, color: "var(--x-text-secondary)" }}>
                    Loading conversation...
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user?.id;
                    const isZoom = m.text?.includes("zoom.us");

                    return (
                      <div
                        key={m.id}
                        className={`x-dm-row ${isMine ? "mine" : "theirs"}`}
                      >
                        <div className="x-dm-bubble-wrap">
                          {!isMine && (
                            <img
                              src={avatarFor(m.sender || activeUser)}
                              alt=""
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: "50%",
                                objectFit: "cover",
                                marginBottom: 2,
                                background: "var(--x-search-bg)",
                              }}
                            />
                          )}

                          <div className={`x-dm-bubble ${isMine ? "mine" : "theirs"}`}>
                            <div>{m.text}</div>

                            {/* Rich Zoom Invite Card if message contains Zoom link */}
                            {isZoom && (
                              <div className="x-dm-zoom-card">
                                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700 }}>
                                  <Video size={16} /> Zoom Meeting Link
                                </div>
                                <a
                                  href="https://zoom.us/start/videomeeting"
                                  target="_blank"
                                  rel="noreferrer"
                                  className="x-dm-zoom-btn"
                                >
                                  <Video size={14} /> Join Zoom Call
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="x-dm-time">
                          {formatMessageTime(m.createdAt)}
                          {isMine && " · Sent"}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Composer */}
              <div className="x-dm-composer">
                <div className="x-dm-composer-actions">
                  <button
                    className="x-dm-action-btn"
                    title="Send Zoom Meeting Invite"
                    onClick={sendZoomInvite}
                  >
                    <Video size={18} />
                  </button>
                  <button
                    className="x-dm-action-btn"
                    title="Quick Like"
                    onClick={() => sendMessage("Liked your message ❤️")}
                  >
                    <Heart size={18} />
                  </button>
                </div>

                <div className="x-dm-input-box">
                  <textarea
                    value={text}
                    placeholder="Start a new message"
                    rows={1}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={onComposerKeyDown}
                  />
                </div>

                <button
                  className="x-dm-send-btn"
                  title="Send message"
                  onClick={() => sendMessage()}
                  disabled={sending || !text.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          ) : (
            /* EMPTY VIEW WHEN NO CHAT IS SELECTED */
            <div className="x-dm-empty-view">
              <h2 className="x-dm-empty-title">
                Your{" "}
                <span className="pl-serif-italic" style={{ color: "var(--pl-green-text)" }}>
                  builder
                </span>{" "}
                inbox
              </h2>
              <p className="x-dm-empty-desc">
                Select a conversation on the left or start a new thread to collaborate, share feedback, or jump into a call.
              </p>
              <button
                className="x-dm-primary-btn"
                onClick={() => {
                  setModalResults(suggestedUsers);
                  setShowNewMessageModal(true);
                }}
              >
                Start a conversation
              </button>
            </div>
          )}
        </section>

        {/* ── NEW MESSAGE POPUP MODAL ── */}
        {showNewMessageModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.6)",
              backdropFilter: "blur(4px)",
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
            }}
            onClick={() => setShowNewMessageModal(false)}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 480,
                background: "var(--x-bg)",
                border: "1px solid var(--x-border)",
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
                display: "flex",
                flexDirection: "column",
                maxHeight: "80vh",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div
                style={{
                  height: 54,
                  padding: "0 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: "1px solid var(--x-border)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <button
                    onClick={() => setShowNewMessageModal(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "var(--x-text)",
                      cursor: "pointer",
                      padding: 4,
                    }}
                  >
                    <X size={20} />
                  </button>
                  <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>
                    New message
                  </h2>
                </div>
              </div>

              {/* Search People Input */}
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--x-border)" }}>
                <div className="x-dm-search-box focused">
                  <Search size={16} color="var(--x-blue)" />
                  <input
                    autoFocus
                    value={modalSearch}
                    placeholder="Search people..."
                    onChange={(e) => {
                      setModalSearch(e.target.value);
                      searchUsers(e.target.value, "modal");
                    }}
                  />
                </div>
              </div>

              {/* Suggestions / Results */}
              <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
                {modalResults.length > 0 ? (
                  modalResults.map((person) => (
                    <button
                      key={person.id}
                      className="x-dm-thread-item"
                      onClick={() => startConversation(person.id)}
                    >
                      <img
                        src={avatarFor(person)}
                        alt=""
                        className="x-dm-avatar"
                      />
                      <div className="x-dm-thread-content">
                        <div className="x-dm-thread-name">
                          {person.fullName || person.username}
                        </div>
                        <div className="x-dm-thread-handle">
                          @{person.username}
                        </div>
                        {person.bio && (
                          <div style={{ fontSize: 12, color: "var(--x-text-secondary)", marginTop: 2 }}>
                            {person.bio}
                          </div>
                        )}
                      </div>
                    </button>
                  ))
                ) : modalSearch.trim() ? (
                  <div style={{ padding: 24, textAlign: "center", color: "var(--x-text-secondary)" }}>
                    No users found matching "{modalSearch}"
                  </div>
                ) : (
                  <div style={{ padding: 24, textAlign: "center", color: "var(--x-text-secondary)" }}>
                    Type a username to start a conversation.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}