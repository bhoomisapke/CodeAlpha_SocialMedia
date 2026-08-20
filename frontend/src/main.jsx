import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API = "http://127.0.0.1:8000/api";
const current = 1;

const avatarEmoji = {
  bhoomi: "🌸",
  alex: "📸",
  maya: "🎨",
  rahul: "💻",
};

function Avatar({ username, size = "normal" }) {
  return <div className={`avatar ${size}`}>{avatarEmoji[username] || "😊"}</div>;
}

function App() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [tab, setTab] = useState("home");

  const [postText, setPostText] = useState("");
  const [commentText, setCommentText] = useState({});
  const [chatText, setChatText] = useState("");
  const [chatUser, setChatUser] = useState(2);

  const currentUser = users.find((u) => u.id === current);
  const chatPartner = users.find((u) => u.id === Number(chatUser));

  const load = async () => {
    try {
      const [u, p, s, n, m] = await Promise.all([
        fetch(`${API}/users/`).then((r) => r.json()),
        fetch(`${API}/posts/`).then((r) => r.json()),
        fetch(`${API}/stories/`).then((r) => r.json()),
        fetch(`${API}/notifications/?user_id=${current}`).then((r) => r.json()),
        fetch(`${API}/messages/?user_id=${current}`).then((r) => r.json()),
      ]);
      setUsers(u);
      setPosts(p);
      setStories(s);
      setNotifs(n);
      setMessages(m);
    } catch (e) {
      console.error("Could not connect to Django:", e);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addPost = async () => {
    if (!postText.trim()) return;
    await fetch(`${API}/posts/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author_id: current, content: postText.trim() }),
    });
    setPostText("");
    load();
  };

  const like = async (id) => {
    await fetch(`${API}/like/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: current, post_id: id }),
    });
    load();
  };

  const addComment = async (postId) => {
    const text = (commentText[postId] || "").trim();
    if (!text) return;
    await fetch(`${API}/comments/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: current, post_id: postId, text }),
    });
    setCommentText({ ...commentText, [postId]: "" });
    load();
  };

  const follow = async (id) => {
    await fetch(`${API}/follow/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ follower_id: current, following_id: id }),
    });
    load();
  };

  const sendMessage = async () => {
    if (!chatText.trim()) return;
    await fetch(`${API}/messages/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender_id: current,
        receiver_id: Number(chatUser),
        text: chatText.trim(),
      }),
    });
    setChatText("");
    load();
  };

  const myMessages = messages.filter(
    (m) =>
      (m.sender === currentUser?.username && m.receiver === chatPartner?.username) ||
      (m.receiver === currentUser?.username && m.sender === chatPartner?.username)
  );

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✨</div>
          <div>
            <h1>VibeCircle</h1>
            <span>Connect • Share • Chat</span>
          </div>
        </div>

        <nav>
          {[
            ["home", "🏠 Home"],
            ["people", "👥 People"],
            ["stories", "🌈 Stories"],
            ["chat", "💬 Chat"],
            ["notifications", `🔔 Alerts ${notifs.length ? `(${notifs.length})` : ""}`],
          ].map(([key, label]) => (
            <button
              key={key}
              className={tab === key ? "active" : ""}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mini-user">
          <Avatar username={currentUser?.username} />
          <span>@{currentUser?.username || "you"}</span>
        </div>
      </header>

      <main>
        {tab === "home" && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">WELCOME BACK ✨</p>
                <h2>Share your vibe, {currentUser?.username || "friend"}!</h2>
                <p>Post something, discover people, and stay connected.</p>
              </div>
              <div className="welcome-emoji">💜</div>
            </section>

            <section className="composer">
              <div className="composer-top">
                <Avatar username={currentUser?.username} />
                <textarea
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="What are you thinking about?"
                />
              </div>
              <div className="composer-bottom">
                <span>🌟 Share an update with everyone</span>
                <button onClick={addPost}>🚀 Post</button>
              </div>
            </section>

            {posts.map((p) => (
              <article className="card post-card" key={p.id}>
                <div className="post-head">
                  <Avatar username={p.author} />
                  <div>
                    <b>@{p.author}</b>
                    <small>{new Date(p.created_at).toLocaleString()}</small>
                  </div>
                  <button className="more">•••</button>
                </div>

                <p className="post-content">{p.content}</p>

                {p.image && <img className="post-image" src={p.image} alt="" />}

                <div className="actions">
                  <button onClick={() => like(p.id)}>❤️ {p.likes}</button>
                  <span>💬 {p.comments.length}</span>
                </div>

                <div className="comments">
                  {p.comments.map((c) => (
                    <div className="comment" key={c.id}>
                      <Avatar username={c.user} size="small" />
                      <div><b>@{c.user}</b><span>{c.text}</span></div>
                    </div>
                  ))}

                  <div className="comment-box">
                    <input
                      value={commentText[p.id] || ""}
                      onChange={(e) =>
                        setCommentText({ ...commentText, [p.id]: e.target.value })
                      }
                      placeholder="Write a comment..."
                      onKeyDown={(e) => e.key === "Enter" && addComment(p.id)}
                    />
                    <button onClick={() => addComment(p.id)}>Send</button>
                  </div>
                </div>
              </article>
            ))}
          </>
        )}

        {tab === "people" && (
          <>
            <section className="section-title">
              <p className="eyebrow">DISCOVER</p>
              <h2>People you may know 👋</h2>
            </section>
            <section className="grid">
              {users.map((u) => (
                <article className="card profile" key={u.id}>
                  <Avatar username={u.username} size="large" />
                  <h2>@{u.username}</h2>
                  <p>{u.bio}</p>
                  <div className="stats">
                    <span><b>{u.followers}</b> followers</span>
                    <span><b>{u.following}</b> following</span>
                  </div>
                  {u.id !== current && (
                    <button className="gradient-btn" onClick={() => follow(u.id)}>
                      🤝 Follow / Unfollow
                    </button>
                  )}
                </article>
              ))}
            </section>
          </>
        )}

        {tab === "stories" && (
          <>
            <section className="section-title">
              <p className="eyebrow">TODAY'S VIBES</p>
              <h2>Stories 🌈</h2>
            </section>
            <section className="story-row">
              {stories.map((s) => (
                <article className="story" key={s.id}>
                  <div className="story-avatar"><Avatar username={s.author} size="large" /></div>
                  <div className="story-name">@{s.author}</div>
                  <p>{s.content}</p>
                </article>
              ))}
            </section>
          </>
        )}

        {tab === "chat" && (
          <>
            <section className="section-title">
              <p className="eyebrow">MESSAGES</p>
              <h2>Chat with friends 💬</h2>
            </section>

            <section className="chat-layout">
              <aside className="chat-sidebar">
                <h3>People</h3>
                {users.filter((u) => u.id !== current).map((u) => (
                  <button
                    key={u.id}
                    className={Number(chatUser) === u.id ? "chat-person selected" : "chat-person"}
                    onClick={() => setChatUser(u.id)}
                  >
                    <Avatar username={u.username} size="small" />
                    <span>
                      <b>@{u.username}</b>
                      <small>Tap to chat</small>
                    </span>
                  </button>
                ))}
              </aside>

              <section className="chat-window">
                <div className="chat-header">
                  <Avatar username={chatPartner?.username} />
                  <div>
                    <b>@{chatPartner?.username || "friend"}</b>
                    <small>● Online in demo</small>
                  </div>
                </div>

                <div className="messages">
                  {myMessages.length === 0 && (
                    <div className="empty-chat">👋 Say hello and start the conversation!</div>
                  )}

                  {myMessages.map((m) => {
                    const mine = m.sender === currentUser?.username;
                    return (
                      <div className={mine ? "message mine" : "message"}>
                        <span>{m.text}</span>
                        <small>{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
                      </div>
                    );
                  })}
                </div>

                <div className="chat-input">
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder={`Message @${chatPartner?.username || "friend"}...`}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  />
                  <button onClick={sendMessage}>➤</button>
                </div>
              </section>
            </section>
          </>
        )}

        {tab === "notifications" && (
          <>
            <section className="section-title">
              <p className="eyebrow">UPDATES</p>
              <h2>Your notifications 🔔</h2>
            </section>
            <section className="card notification-list">
              {notifs.length === 0 && <p>No new notifications.</p>}
              {notifs.map((n) => (
                <div className="notification" key={n.id}>
                  <div className="notification-icon">🔔</div>
                  <div>
                    <b>New activity</b>
                    <p>{n.text}</p>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>

      <footer>✨ VibeCircle · A CodeAlpha social media project</footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
