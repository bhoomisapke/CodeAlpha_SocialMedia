import { Router, type IRouter, type Request, type Response } from "express";

type User = {
  id: number;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  online: boolean;
  isFollowing: boolean;
};
type Comment = { id: number; postId: number; user: User; text: string; createdAt: string };
type Post = { id: number; user: User; body: string; image: string | null; likes: number; liked: boolean; comments: Comment[]; createdAt: string };
type Story = { id: number; user: User; label: string; image: string; seen: boolean };
type Message = { id: number; conversationId: number; senderId: number; text: string; createdAt: string };
type Conversation = { id: number; user: User; messages: Message[]; unread: number };
type Notification = { id: number; type: string; actor: User; text: string; createdAt: string; read: boolean };

const avatarUrls = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=160&h=160&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=160&h=160&fit=crop&crop=faces",
];
const photoUrls = [
  "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900&h=620&fit=crop",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900&h=620&fit=crop",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&h=620&fit=crop",
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&h=620&fit=crop",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900&h=620&fit=crop",
];

const names = [
  ["maya.lane", "Maya Lane", "Editorial designer finding color in ordinary days.", 1280, 438],
  ["noah.stone", "Noah Stone", "Making things, taking walks, learning out loud.", 892, 211],
  ["sofia.chen", "Sofia Chen", "Product builder, tea drinker, occasional photographer.", 2450, 612],
  ["eli.wright", "Eli Wright", "Independent filmmaker chasing the next good frame.", 676, 304],
  ["lena.park", "Lena Park", "Food stories and little rituals from my kitchen.", 1890, 524],
  ["james.lee", "James Lee", "Developer by day. Synth collector by night.", 734, 280],
  ["riley.fox", "Riley Fox", "Creative director / plant parent / curious human.", 3201, 801],
  ["zara.khan", "Zara Khan", "Words, worlds, and a soft spot for old bookstores.", 1450, 392],
  ["kai.morgan", "Kai Morgan", "Ocean air, mountain light, always outside.", 2012, 714],
  ["ava.rose", "Ava Rose", "Ceramics, slow mornings, and making a home.", 982, 345],
] as const;

const users: User[] = names.map(([username, displayName, bio, followers, following], index) => ({
  id: index + 1, username, displayName, bio, followers, following,
  avatar: avatarUrls[index], online: [0, 2, 4, 7].includes(index), isFollowing: [0, 2, 4].includes(index),
}));
const currentUser = { ...users[0], isFollowing: false };
const now = Date.now();
const ago = (hours: number) => new Date(now - hours * 3600000).toISOString();

const posts: Post[] = [
  { id: 1, user: users[1], body: "A tiny reminder: you don't have to rush the good parts. Let the morning take its time.", image: photoUrls[0], likes: 248, liked: false, createdAt: ago(1), comments: [] },
  { id: 2, user: users[4], body: "Saturday market haul. The tomatoes were too beautiful not to photograph.", image: photoUrls[1], likes: 183, liked: true, createdAt: ago(3), comments: [] },
  { id: 3, user: users[2], body: "Just shipped a little thing I've been quietly working on for months. Feels good to let it out into the world.", image: null, likes: 312, liked: false, createdAt: ago(5), comments: [] },
  { id: 4, user: users[6], body: "Somewhere between a sketch and a finished thought.", image: photoUrls[2], likes: 97, liked: false, createdAt: ago(8), comments: [] },
  { id: 5, user: users[7], body: "Found my favorite kind of afternoon: no plans, a book, and the window open.", image: photoUrls[3], likes: 201, liked: false, createdAt: ago(12), comments: [] },
  { id: 6, user: users[3], body: "The light did all the directing today.", image: photoUrls[4], likes: 156, liked: true, createdAt: ago(18), comments: [] },
  { id: 7, user: users[8], body: "Reminder to look up. The sky is usually doing something interesting.", image: photoUrls[0], likes: 89, liked: false, createdAt: ago(22), comments: [] },
  { id: 8, user: users[9], body: "New pieces from the kiln. Still learning how to let the clay surprise me.", image: photoUrls[1], likes: 276, liked: false, createdAt: ago(26), comments: [] },
  { id: 9, user: users[5], body: "A playlist for a long train ride: warm synths, soft drums, no skips.", image: null, likes: 74, liked: false, createdAt: ago(30), comments: [] },
  { id: 10, user: users[0], body: "The best ideas usually arrive while doing something else.", image: null, likes: 119, liked: false, createdAt: ago(36), comments: [] },
  { id: 11, user: users[1], body: "Weekend notes from a city that keeps finding new corners.", image: photoUrls[2], likes: 145, liked: false, createdAt: ago(40), comments: [] },
  { id: 12, user: users[4], body: "A good meal is a small way of saying: stay a little longer.", image: photoUrls[3], likes: 221, liked: false, createdAt: ago(48), comments: [] },
];
posts[0].comments = [
  { id: 1, postId: 1, user: users[0], text: "I needed this today.", createdAt: ago(0.5) },
  { id: 2, postId: 1, user: users[4], text: "The gentle reminders are the best ones.", createdAt: ago(0.25) },
];
posts[2].comments = [{ id: 3, postId: 3, user: users[6], text: "This is such a good feeling. Congrats!", createdAt: ago(2) }];

const stories: Story[] = users.slice(0, 7).map((user, index) => ({
  id: index + 1, user, label: index === 0 ? "Your story" : ["Studio day", "Weekend light", "New project", "On the road", "In the kitchen", "Late walk"][index - 1],
  image: photoUrls[index % photoUrls.length], seen: index === 0 || index === 4,
}));
const conversations: Conversation[] = users.slice(1, 6).map((user, index) => ({
  id: index + 1, user, unread: index === 0 ? 2 : index === 3 ? 1 : 0,
  messages: [
    { id: index * 2 + 1, conversationId: index + 1, senderId: user.id, text: ["Loved your latest post.", "Are we still on for Saturday?", "This made me think of you.", "You have to see this place.", "What are you working on?"][index], createdAt: ago(index + 1) },
    ...(index < 2 ? [{ id: index * 2 + 2, conversationId: index + 1, senderId: 1, text: ["Thank you! That means a lot.", "Absolutely, I can't wait."][index], createdAt: ago(index + 0.5) }] : []),
  ],
}));
const notifications: Notification[] = [
  { id: 1, type: "like", actor: users[4], text: "liked your post", createdAt: ago(0.5), read: false },
  { id: 2, type: "follow", actor: users[2], text: "started following you", createdAt: ago(2), read: false },
  { id: 3, type: "comment", actor: users[6], text: "commented on your post", createdAt: ago(5), read: false },
  { id: 4, type: "like", actor: users[1], text: "liked your photo", createdAt: ago(9), read: true },
  { id: 5, type: "follow", actor: users[8], text: "started following you", createdAt: ago(24), read: true },
];

const findPost = (id: number) => posts.find((post) => post.id === id);
const findUser = (id: number) => users.find((user) => user.id === id);
const parseId = (value: string) => Number.parseInt(value, 10);
const socialRouter: IRouter = Router();

socialRouter.get("/social/bootstrap", (_req: Request, res: Response) => {
  res.json({ currentUser, users, posts, stories, conversations, notifications });
});

socialRouter.post("/social/posts", (req: Request, res: Response) => {
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (!body) return res.status(400).json({ error: "Post text is required" });
  const post: Post = { id: Math.max(...posts.map((item) => item.id)) + 1, user: currentUser, body, image: typeof req.body.image === "string" ? req.body.image : null, likes: 0, liked: false, comments: [], createdAt: new Date().toISOString() };
  posts.unshift(post);
  return res.status(201).json(post);
});

socialRouter.post("/social/posts/:postId/like", (req: Request, res: Response) => {
  const post = findPost(parseId(String(req.params.postId)));
  if (!post) return res.status(404).json({ error: "Post not found" });
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  return res.json(post);
});

socialRouter.post("/social/posts/:postId/comments", (req: Request, res: Response) => {
  const post = findPost(parseId(String(req.params.postId)));
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!post) return res.status(404).json({ error: "Post not found" });
  if (!text) return res.status(400).json({ error: "Comment text is required" });
  const comment = { id: Math.floor(Math.random() * 100000), postId: post.id, user: currentUser, text, createdAt: new Date().toISOString() };
  post.comments.push(comment);
  return res.status(201).json(comment);
});

socialRouter.post("/social/users/:userId/follow", (req: Request, res: Response) => {
  const user = findUser(parseId(String(req.params.userId)));
  if (!user) return res.status(404).json({ error: "User not found" });
  user.isFollowing = !user.isFollowing;
  user.followers += user.isFollowing ? 1 : -1;
  return res.json(user);
});

socialRouter.post("/social/messages", (req: Request, res: Response) => {
  const conversationId = Number(req.body?.conversationId);
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const conversation = conversations.find((item) => item.id === conversationId);
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  if (!text) return res.status(400).json({ error: "Message text is required" });
  const message = { id: Math.floor(Math.random() * 100000), conversationId, senderId: currentUser.id, text, createdAt: new Date().toISOString() };
  conversation.messages.push(message);
  conversation.unread = 0;
  return res.status(201).json(message);
});

export default socialRouter;