import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API = "http://127.0.0.1:8000/api";

const avatarEmoji = {
  bhoomi: "🌸",
  alex: "📸",
  maya: "🎨",
  rahul: "💻",
};

function Avatar({ username, size = "normal" }) {
  return (
    <div className={`avatar ${size}`}>
      {avatarEmoji[username] || "😊"}
    </div>
  );
}

/* =========================
   LOGIN / REGISTER
========================= */

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const endpoint = mode === "login" ? "login" : "register";

    const requestBody =
      mode === "login"
        ? {
            username: username.trim(),
            password,
          }
        : {
            username: username.trim(),
            email: email.trim(),
            password,
          };

    try {
      const response = await fetch(`${API}/${endpoint}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      localStorage.setItem(
        "socialhub_user",
        JSON.stringify(data.user)
      );

      onLogin(data.user);
    } catch (error) {
      console.error(error);
      setError(
        "Cannot connect to Django. Make sure the backend server is running."
      );
    }

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-icon login-icon">✨</div>

        <h1>SocialHub</h1>

        <p>Connect • Share • Chat</p>

        <h2>
          {mode === "login"
            ? "Welcome back!"
            : "Create your account"}
        </h2>

        <form onSubmit={submit}>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
          />

          {mode === "register" && (
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
          )}

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="gradient-btn login-btn"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>
        </form>

        <button
          type="button"
          className="switch-login"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login"
            ? "Create a new account"
            : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}

/* =========================
   MAIN APP
========================= */

function App() {
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem("socialhub_user");

      if (!saved) {
        return null;
      }

      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  if (!authUser) {
    return <Login onLogin={setAuthUser} />;
  }

  return (
    <SocialApp
      authUser={authUser}
      setAuthUser={setAuthUser}
    />
  );
}

/* =========================
   SOCIAL APPLICATION
========================= */

function SocialApp({ authUser, setAuthUser }) {
  const current = authUser.id;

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

  const [selectedPost, setSelectedPost] = useState(null);

  const currentUser =
    users.find((u) => u.id === current) || authUser;

  const chatPartner = users.find(
    (u) => u.id === Number(chatUser)
  );

  /* =========================
     LOAD DATA
  ========================= */

  const load = async () => {
    try {
      const [
        usersResponse,
        postsResponse,
        storiesResponse,
        notificationsResponse,
        messagesResponse,
      ] = await Promise.all([
        fetch(`${API}/users/`),
        fetch(`${API}/posts/`),
        fetch(`${API}/stories/`),
        fetch(`${API}/notifications/?user_id=${current}`),
        fetch(`${API}/messages/?user_id=${current}`),
      ]);

      const usersData = await usersResponse.json();
      const postsData = await postsResponse.json();
      const storiesData = await storiesResponse.json();
      const notificationsData =
        await notificationsResponse.json();
      const messagesData = await messagesResponse.json();

      if (Array.isArray(usersData)) {
        setUsers(usersData);
      }

      if (Array.isArray(postsData)) {
        setPosts(postsData);
      }

      if (Array.isArray(storiesData)) {
        setStories(storiesData);
      }

      if (Array.isArray(notificationsData)) {
        setNotifs(notificationsData);
      }

      if (Array.isArray(messagesData)) {
        setMessages(messagesData);
      }
    } catch (error) {
      console.error(
        "Could not connect to Django:",
        error
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  /* =========================
     LOGOUT
  ========================= */

  const logout = () => {
    localStorage.removeItem("socialhub_user");
    setAuthUser(null);
  };

  /* =========================
     OPEN POST
  ========================= */

  const openPost = async (id) => {
    try {
      const response = await fetch(
        `${API}/posts/${id}/`
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Post not found.");
        return;
      }

      setSelectedPost(data);
    } catch (error) {
      console.error(
        "Could not load post:",
        error
      );
    }
  };

  /* =========================
     CREATE POST
  ========================= */

  const addPost = async () => {
    if (!postText.trim()) {
      return;
    }

    try {
      const response = await fetch(`${API}/posts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          author_id: current,
          content: postText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Could not create post.");
        return;
      }

      setPostText("");

      await load();
    } catch (error) {
      console.error(error);
      alert("Could not connect to Django.");
    }
  };

  /* =========================
     LIKE
  ========================= */

  const like = async (id) => {
    try {
      await fetch(`${API}/like/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: current,
          post_id: id,
        }),
      });

      await load();

      if (selectedPost && selectedPost.id === id) {
        const response = await fetch(
          `${API}/posts/${id}/`
        );

        if (response.ok) {
          const data = await response.json();
          setSelectedPost(data);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================
     COMMENT
  ========================= */

  const addComment = async (postId) => {
    const text = (
      commentText[postId] || ""
    ).trim();

    if (!text) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/comments/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: current,
            post_id: postId,
            text,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || "Could not add comment.");
        return;
      }

      setCommentText({
        ...commentText,
        [postId]: "",
      });

      await load();

      if (selectedPost && selectedPost.id === postId) {
        const response = await fetch(
          `${API}/posts/${postId}/`
        );

        if (response.ok) {
          const data = await response.json();
          setSelectedPost(data);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================
     FOLLOW
  ========================= */

  const follow = async (id) => {
    try {
      await fetch(`${API}/follow/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          follower_id: current,
          following_id: id,
        }),
      });

      await load();
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================
     SEND MESSAGE
  ========================= */

  const sendMessage = async () => {
    if (!chatText.trim()) {
      return;
    }

    try {
      await fetch(`${API}/messages/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender_id: current,
          receiver_id: Number(chatUser),
          text: chatText.trim(),
        }),
      });

      setChatText("");

      await load();
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================
     CHAT FILTER
  ========================= */

  const myMessages = messages.filter(
    (m) =>
      (m.sender === currentUser?.username &&
        m.receiver ===
          chatPartner?.username) ||
      (m.receiver === currentUser?.username &&
        m.sender ===
          chatPartner?.username)
  );

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="app">

      {/* HEADER */}

      <header className="topbar">

        <div className="brand">

          <div className="brand-icon">
            ✨
          </div>

          <div>
            <h1>SocialHub</h1>

            <span>
              Connect • Share • Chat
            </span>
          </div>

        </div>

        <nav>
          {[
            ["home", "🏠 Home"],
            ["people", "👥 People"],
            ["stories", "🌈 Stories"],
            ["chat", "💬 Chat"],
            [
              "notifications",
              `🔔 Alerts ${
                notifs.length
                  ? `(${notifs.length})`
                  : ""
              }`,
            ],
          ].map(([key, label]) => (
            <button
              key={key}
              className={
                tab === key
                  ? "active"
                  : ""
              }
              onClick={() => {
                setTab(key);
                setSelectedPost(null);
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mini-user">

          <Avatar
            username={
              currentUser?.username
            }
          />

          <span>
            @
            {currentUser?.username ||
              "you"}
          </span>

          <button
            type="button"
            onClick={logout}
            title="Logout"
          >
            🚪
          </button>

        </div>

      </header>

      <main>

        {/* =========================
            HOME
        ========================= */}

        {tab === "home" && (
          <>
            <section className="welcome">

              <div>

                <p className="eyebrow">
                  WELCOME BACK ✨
                </p>

                <h2>
                  Share your vibe,{" "}
                  {currentUser?.username ||
                    "friend"}!
                </h2>

                <p>
                  Post something, discover
                  people, and stay connected.
                </p>

              </div>

              <div className="welcome-emoji">
                💜
              </div>

            </section>

            {/* COMPOSER */}

            <section className="composer">

              <div className="composer-top">

                <Avatar
                  username={
                    currentUser?.username
                  }
                />

                <textarea
                  value={postText}
                  onChange={(e) =>
                    setPostText(
                      e.target.value
                    )
                  }
                  placeholder="What are you thinking about?"
                />

              </div>

              <div className="composer-bottom">

                <span>
                  🌟 Share an update with
                  everyone
                </span>

                <button
                  onClick={addPost}
                >
                  🚀 Post
                </button>

              </div>

            </section>

            {/* SELECTED POST */}

            {selectedPost && (
              <section className="card post-detail">

                <button
                  className="back-btn"
                  onClick={() =>
                    setSelectedPost(null)
                  }
                >
                  ← Back to Home
                </button>

                <div className="post-head">

                  <Avatar
                    username={
                      selectedPost.author
                    }
                  />

                  <div>

                    <b>
                      @
                      {
                        selectedPost.author
                      }
                    </b>

                    <small>
                      {new Date(
                        selectedPost.created_at
                      ).toLocaleString()}
                    </small>

                  </div>

                </div>

                <p className="post-content">
                  {selectedPost.content}
                </p>

                {selectedPost.image && (
                  <img
                    className="post-image"
                    src={
                      selectedPost.image
                    }
                    alt="Post"
                  />
                )}

                <div className="actions">

                  <button
                    onClick={() =>
                      like(
                        selectedPost.id
                      )
                    }
                  >
                    ❤️{" "}
                    {selectedPost.likes}
                  </button>

                  <span>
                    💬{" "}
                    {
                      selectedPost.comments
                        .length
                    }
                  </span>

                </div>

                <div className="comments">

                  <h3>
                    Comments
                  </h3>

                  {selectedPost.comments.map(
                    (comment) => (
                      <div
                        className="comment"
                        key={comment.id}
                      >

                        <Avatar
                          username={
                            comment.user
                          }
                          size="small"
                        />

                        <div>
                          <b>
                            @
                            {
                              comment.user
                            }
                          </b>

                          <span>
                            {
                              comment.text
                            }
                          </span>
                        </div>

                      </div>
                    )
                  )}

                  <div className="comment-box">

                    <input
                      value={
                        commentText[
                          selectedPost.id
                        ] || ""
                      }
                      onChange={(e) =>
                        setCommentText({
                          ...commentText,
                          [selectedPost.id]:
                            e.target.value,
                        })
                      }
                      placeholder="Write a comment..."
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter"
                        ) {
                          addComment(
                            selectedPost.id
                          );
                        }
                      }}
                    />

                    <button
                      onClick={() =>
                        addComment(
                          selectedPost.id
                        )
                      }
                    >
                      Send
                    </button>

                  </div>

                </div>

              </section>
            )}

            {/* POSTS */}

            {posts.length === 0 && (
              <section className="card">
                <h3>
                  No posts yet
                </h3>

                <p>
                  Be the first person to
                  share something!
                </p>
              </section>
            )}

            {posts.map((p) => (
              <article
                className="card post-card"
                key={p.id}
                onClick={() =>
                  openPost(p.id)
                }
                style={{
                  cursor: "pointer",
                }}
              >

                <div className="post-head">

                  <Avatar
                    username={p.author}
                  />

                  <div>
                    <b>
                      @{p.author}
                    </b>

                    <small>
                      {new Date(
                        p.created_at
                      ).toLocaleString()}
                    </small>
                  </div>

                  <button
                    className="more"
                    onClick={(e) =>
                      e.stopPropagation()
                    }
                  >
                    •••
                  </button>

                </div>

                <p className="post-content">
                  {p.content}
                </p>

                {p.image && (
                  <img
                    className="post-image"
                    src={p.image}
                    alt=""
                  />
                )}

                <div
                  className="actions"
                  onClick={(e) =>
                    e.stopPropagation()
                  }
                >

                  <button
                    onClick={() =>
                      like(p.id)
                    }
                  >
                    ❤️ {p.likes}
                  </button>

                  <span>
                    💬{" "}
                    {p.comments.length}
                  </span>

                </div>

                <div
                  className="comments"
                  onClick={(e) =>
                    e.stopPropagation()
                  }
                >

                  {p.comments.map((c) => (
                    <div
                      className="comment"
                      key={c.id}
                    >

                      <Avatar
                        username={c.user}
                        size="small"
                      />

                      <div>

                        <b>
                          @{c.user}
                        </b>

                        <span>
                          {c.text}
                        </span>

                      </div>

                    </div>
                  ))}

                  <div className="comment-box">

                    <input
                      value={
                        commentText[p.id] ||
                        ""
                      }
                      onChange={(e) =>
                        setCommentText({
                          ...commentText,
                          [p.id]:
                            e.target.value,
                        })
                      }
                      placeholder="Write a comment..."
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter"
                        ) {
                          addComment(p.id);
                        }
                      }}
                    />

                    <button
                      onClick={() =>
                        addComment(p.id)
                      }
                    >
                      Send
                    </button>

                  </div>

                </div>

              </article>
            ))}
          </>
        )}

        {/* =========================
            PEOPLE
        ========================= */}

        {tab === "people" && (
          <>
            <section className="section-title">

              <p className="eyebrow">
                DISCOVER
              </p>

              <h2>
                People you may know 👋
              </h2>

            </section>

            <section className="grid">

              {users.map((u) => (
                <article
                  className="card profile"
                  key={u.id}
                >

                  <Avatar
                    username={u.username}
                    size="large"
                  />

                  <h2>
                    @{u.username}
                  </h2>

                  <p>
                    {u.bio}
                  </p>

                  <div className="stats">

                    <span>
                      <b>
                        {u.followers}
                      </b>{" "}
                      followers
                    </span>

                    <span>
                      <b>
                        {u.following}
                      </b>{" "}
                      following
                    </span>

                  </div>

                  {u.id !== current && (
                    <button
                      className="gradient-btn"
                      onClick={() =>
                        follow(u.id)
                      }
                    >
                      🤝 Follow / Unfollow
                    </button>
                  )}

                </article>
              ))}

            </section>
          </>
        )}

        {/* =========================
            STORIES
        ========================= */}

        {tab === "stories" && (
          <>
            <section className="section-title">

              <p className="eyebrow">
                TODAY'S VIBES
              </p>

              <h2>
                Stories 🌈
              </h2>

            </section>

            <section className="story-row">

              {stories.map((s) => (
                <article
                  className="story"
                  key={s.id}
                >

                  <div className="story-avatar">
                    <Avatar
                      username={s.author}
                      size="large"
                    />
                  </div>

                  <div className="story-name">
                    @{s.author}
                  </div>

                  <p>
                    {s.content}
                  </p>

                </article>
              ))}

            </section>
          </>
        )}

        {/* =========================
            CHAT
        ========================= */}

        {tab === "chat" && (
          <>
            <section className="section-title">

              <p className="eyebrow">
                MESSAGES
              </p>

              <h2>
                Chat with friends 💬
              </h2>

            </section>

            <section className="chat-layout">

              <aside className="chat-sidebar">

                <h3>
                  People
                </h3>

                {users
                  .filter(
                    (u) =>
                      u.id !== current
                  )
                  .map((u) => (
                    <button
                      key={u.id}
                      className={
                        Number(chatUser) ===
                        u.id
                          ? "chat-person selected"
                          : "chat-person"
                      }
                      onClick={() =>
                        setChatUser(u.id)
                      }
                    >

                      <Avatar
                        username={
                          u.username
                        }
                        size="small"
                      />

                      <span>

                        <b>
                          @{u.username}
                        </b>

                        <small>
                          Tap to chat
                        </small>

                      </span>

                    </button>
                  ))}
              </aside>

              <section className="chat-window">

                <div className="chat-header">

                  <Avatar
                    username={
                      chatPartner?.username
                    }
                  />

                  <div>

                    <b>
                      @
                      {chatPartner?.username ||
                        "friend"}
                    </b>

                    <small>
                      ● Online in demo
                    </small>

                  </div>

                </div>

                <div className="messages">

                  {myMessages.length ===
                    0 && (
                    <div className="empty-chat">
                      👋 Say hello and start
                      the conversation!
                    </div>
                  )}

                  {myMessages.map((m) => {
                    const mine =
                      m.sender ===
                      currentUser?.username;

                    return (
                      <div
                        className={
                          mine
                            ? "message mine"
                            : "message"
                        }
                        key={m.id}
                      >

                        <span>
                          {m.text}
                        </span>

                        <small>
                          {new Date(
                            m.created_at
                          ).toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute:
                                "2-digit",
                            }
                          )}
                        </small>

                      </div>
                    );
                  })}

                </div>

                <div className="chat-input">

                  <input
                    value={chatText}
                    onChange={(e) =>
                      setChatText(
                        e.target.value
                      )
                    }
                    placeholder={`Message @${
                      chatPartner?.username ||
                      "friend"
                    }...`}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter"
                      ) {
                        sendMessage();
                      }
                    }}
                  />

                  <button
                    onClick={sendMessage}
                  >
                    ➤
                  </button>

                </div>

              </section>

            </section>
          </>
        )}

        {/* =========================
            NOTIFICATIONS
        ========================= */}

        {tab === "notifications" && (
          <>
            <section className="section-title">

              <p className="eyebrow">
                UPDATES
              </p>

              <h2>
                Your notifications 🔔
              </h2>

            </section>

            <section className="card notification-list">

              {notifs.length === 0 && (
                <p>
                  No new notifications.
                </p>
              )}

              {notifs.map((n) => (
                <div
                  className="notification"
                  key={n.id}
                >

                  <div className="notification-icon">
                    🔔
                  </div>

                  <div>

                    <b>
                      New activity
                    </b>

                    <p>
                      {n.text}
                    </p>

                  </div>

                </div>
              ))}

            </section>
          </>
        )}

      </main>

      <footer>
        ✨ SocialHub · A CodeAlpha social
        media project
      </footer>

    </div>
  );
}

/* =========================
   START REACT
========================= */

createRoot(
  document.getElementById("root")
).render(
  <App />
);