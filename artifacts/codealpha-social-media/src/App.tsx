import { type FormEvent, type ReactNode, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import {
  useAddSocialComment,
  useCreateSocialPost,
  useGetSocialBootstrap,
  getGetSocialBootstrapQueryKey,
  useSendSocialMessage,
  useToggleSocialFollow,
  useToggleSocialPostLike,
  type Notification,
  type Post,
  type SocialBootstrap,
  type Story,
  type User,
} from '@workspace/api-client-react';
import {
  Bell,
  Bookmark,
  Camera,
  ChevronRight,
  Compass,
  Heart,
  Image as ImageIcon,
  Inbox,
  LogIn,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  UserRound,
  UserPlus,
  UsersRound,
  X,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

const timeAgo = (date: string) => {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
};

function Avatar({ user, size = 'md', online = false }: { user?: User; size?: 'sm' | 'md' | 'lg' | 'xl'; online?: boolean }) {
  const sizes = { sm: 'h-8 w-8 text-[11px]', md: 'h-10 w-10 text-xs', lg: 'h-16 w-16 text-lg', xl: 'h-24 w-24 text-2xl' };
  const initials = user?.displayName?.split(' ').map((part) => part[0]).slice(0, 2).join('') || '?';
  return (
    <span className="relative inline-flex shrink-0" data-testid={`avatar-${user?.id ?? 'fallback'}`}>
      <span className={`${sizes[size]} flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 font-display font-bold text-white ring-2 ring-white`}>
        {user?.avatar ? <img src={user.avatar} alt={user.displayName} className="h-full w-full object-cover" /> : initials}
      </span>
      {(online || user?.online) && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />}
    </span>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5" data-testid="link-brand">
      <span className="gradient-ink flex h-10 w-10 items-center justify-center rounded-[13px] text-white shadow-lg shadow-fuchsia-400/20">
        <Sparkles size={19} strokeWidth={2.5} />
      </span>
      <span className="font-display text-[21px] font-bold tracking-[-.04em] text-white">poppy</span>
    </Link>
  );
}

const navItems = [
  { href: '/', label: 'Home', icon: Inbox },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/notifications', label: 'Activity', icon: Bell },
  { href: '/profile', label: 'Profile', icon: UserRound },
];

function NavLink({ href, label, icon: Icon, count }: { href: string; label: string; icon: typeof Inbox; count?: number }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[14px] font-medium text-violet-100/70 transition hover:bg-white/10 hover:text-white">
      <Icon size={19} strokeWidth={1.8} className="transition group-hover:scale-110" />
      <span>{label}</span>
      {count ? <span className="ml-auto rounded-full bg-orange-400 px-2 py-0.5 text-[10px] font-bold text-white">{count}</span> : null}
    </Link>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data, isLoading, isError, refetch } = useGetSocialBootstrap({
    query: { queryKey: getGetSocialBootstrapQueryKey() },
  });

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorScreen onRetry={() => refetch()} />;

  const unread = data.notifications.filter((item) => !item.read).length;
  return (
    <div className="app-noise min-h-[100dvh] bg-[#f6f3fb]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[246px] flex-col bg-[#30204d] px-5 py-7 lg:flex">
        <Brand />
        <div className="mt-14 flex flex-1 flex-col">
          <p className="mb-3 px-3.5 text-[10px] font-bold uppercase tracking-[.19em] text-violet-200/45">Your corner</p>
          <nav className="space-y-1.5">
            {navItems.map((item) => <NavLink key={item.href} {...item} count={item.href === '/notifications' ? unread : undefined} />)}
          </nav>
          <Link href="/create" className="gradient-ink mt-7 flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-fuchsia-900/20 transition hover:-translate-y-0.5" data-testid="link-create-post">
            <Plus size={18} /> Create a post
          </Link>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.07] p-3">
            <div className="flex items-center gap-2.5">
              <Avatar user={data.currentUser} size="sm" online />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{data.currentUser.displayName}</p>
                <p className="truncate text-[11px] text-violet-200/55">@{data.currentUser.username}</p>
              </div>
              <button onClick={() => setLocation('/profile')} className="ml-auto text-violet-200/60 transition hover:text-white" title="Open profile settings" data-testid="button-settings"><Settings size={16} /></button>
            </div>
          </div>
        </div>
        <button onClick={() => setLocation('/login')} className="mt-5 flex items-center gap-3 px-3.5 text-[13px] font-medium text-violet-200/55 transition hover:text-white" data-testid="button-log-out">
          <LogOut size={17} /> Sign out
        </button>
      </aside>
      <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-violet-100 bg-[#f6f3fb]/90 px-4 backdrop-blur-xl lg:hidden">
        <Brand />
        <div className="flex items-center gap-3">
          <Link href="/notifications" className="relative rounded-xl p-2 text-violet-900/70 hover:bg-white" data-testid="link-mobile-notifications"><Bell size={21} />{unread > 0 && <i className="absolute right-1 top-1 h-2 w-2 rounded-full bg-orange-500" />}</Link>
          <Link href="/profile" data-testid="link-mobile-profile"><Avatar user={data.currentUser} size="sm" /></Link>
        </div>
      </header>
      <main className="pb-24 lg:ml-[246px] lg:pb-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-[72px] items-center justify-around border-t border-violet-100 bg-white/95 px-2 shadow-[0_-8px_24px_rgba(69,40,107,.07)] backdrop-blur-lg lg:hidden">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold ${location === href ? 'text-violet-600' : 'text-violet-900/45'}`} data-testid={`link-mobile-${label.toLowerCase()}`}>
            <Icon size={20} strokeWidth={location === href ? 2.5 : 1.8} />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function LoadingScreen() {
  return <div className="min-h-[100dvh] bg-[#f6f3fb] p-5 lg:pl-[290px]"><div className="mx-auto max-w-5xl animate-pulse"><div className="skeleton h-14 w-32 rounded-2xl" /><div className="mt-12 grid gap-6 lg:grid-cols-[1fr_300px]"><div className="space-y-5"><div className="skeleton h-28 rounded-3xl" /><div className="skeleton h-[420px] rounded-3xl" /><div className="skeleton h-[360px] rounded-3xl" /></div><div className="skeleton h-80 rounded-3xl" /></div></div></div>;
}

function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f3fb] px-6"><div className="max-w-sm text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-100 text-orange-500"><X size={28} /></div><h1 className="mt-6 font-display text-2xl font-bold text-violet-950">The feed took a little detour</h1><p className="mt-2 text-sm leading-6 text-violet-900/55">We could not bring your corner of Poppy online. Try once more in a moment.</p><button onClick={onRetry} className="gradient-ink mt-6 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg shadow-fuchsia-300/30" data-testid="button-retry-bootstrap">Try again</button></div></div>;
}

function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="mb-7 flex items-end justify-between gap-4"><div><p className="mb-2 text-[11px] font-bold uppercase tracking-[.18em] text-fuchsia-600">{eyebrow}</p><h1 className="font-display text-3xl font-bold tracking-[-.045em] text-violet-950 sm:text-[38px]">{title}</h1>{subtitle && <p className="mt-2 text-sm text-violet-900/55">{subtitle}</p>}</div>{action}</div>;
}

function StoryRow({ stories }: { stories: Story[] }) {
  const [expanded, setExpanded] = useState(false);
  const visibleStories = expanded ? stories : stories.slice(0, 6);
  return <section className="mb-6 overflow-hidden rounded-3xl border border-violet-100 bg-white p-4 soft-shadow" data-testid="section-stories"><div className="flex items-center justify-between"><h2 className="font-display text-base font-bold text-violet-950">Little moments</h2>{stories.length > 6 && <button onClick={() => setExpanded((current) => !current)} className="text-xs font-bold text-fuchsia-600 hover:text-fuchsia-800" data-testid="button-see-all-stories">{expanded ? 'Show less' : 'See all'}</button>}</div><div className="mt-4 flex gap-4 overflow-x-auto pb-1">{visibleStories.map((story) => <button key={story.id} className="group flex w-[58px] shrink-0 flex-col items-center gap-2" data-testid={`button-story-${story.id}`}><span className={`rounded-full p-[2px] ${story.seen ? 'bg-violet-200' : 'gradient-ink'}`}><span className="block rounded-full bg-white p-[2px]"><Avatar user={story.user} size="md" /></span></span><span className="w-full truncate text-center text-[11px] font-medium text-violet-900/70">{story.label}</span></button>)}</div></section>;
}

function PostCard({ post }: { post: Post }) {
  const queryClient = useQueryClient();
  const like = useToggleSocialPostLike();
  const comment = useAddSocialComment();
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [saved, setSaved] = useState(false);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() });
  const submitComment = (event: FormEvent) => {
    event.preventDefault();
    if (!commentText.trim() || comment.isPending) return;
    comment.mutate({ postId: post.id, data: { text: commentText.trim() } }, { onSuccess: () => { setCommentText(''); invalidate(); } });
  };
  return <article className="lift mb-5 overflow-hidden rounded-3xl border border-violet-100 bg-white soft-shadow" data-testid={`card-post-${post.id}`}>
    <div className="flex items-center gap-3 px-5 py-4"><Link href={`/profile/${post.user.username}`} data-testid={`link-post-user-${post.id}`}><Avatar user={post.user} size="md" /></Link><div className="min-w-0 flex-1"><Link href={`/profile/${post.user.username}`} className="block truncate text-sm font-bold text-violet-950 hover:text-fuchsia-600" data-testid={`link-post-name-${post.id}`}>{post.user.displayName}</Link><p className="text-xs text-violet-900/45">@{post.user.username} · {timeAgo(post.createdAt)}</p></div><button className="rounded-xl p-2 text-violet-900/35 hover:bg-violet-50 hover:text-violet-800" title="More post options" data-testid={`button-post-options-${post.id}`}><MoreHorizontal size={19} /></button></div>
    <p className="px-5 pb-4 text-[15px] leading-7 text-violet-950/85" data-testid={`text-post-body-${post.id}`}>{post.body}</p>
    {post.image && <img src={post.image} alt="Post" className="max-h-[540px] w-full object-cover" data-testid={`img-post-${post.id}`} />}
    <div className="flex items-center justify-between border-t border-violet-50 px-5 py-3 text-xs text-violet-900/45"><span>{post.likes} {post.likes === 1 ? 'like' : 'likes'}</span><button onClick={() => setShowComments((current) => !current)} className="hover:text-violet-700" data-testid={`button-comments-count-${post.id}`}>{post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}</button></div>
    <div className="flex items-center gap-1 border-t border-violet-50 px-3 py-2"><button onClick={() => like.mutate({ postId: post.id }, { onSuccess: invalidate })} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition hover:bg-fuchsia-50 ${post.liked ? 'text-fuchsia-600' : 'text-violet-900/55'}`} data-testid={`button-like-${post.id}`}><Heart size={18} fill={post.liked ? 'currentColor' : 'none'} />{post.liked ? 'Loved' : 'Love'}</button><button onClick={() => setShowComments(true)} className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-violet-900/55 transition hover:bg-violet-50" data-testid={`button-comment-${post.id}`}><MessageCircle size={18} />Reply</button><button onClick={() => setSaved((current) => !current)} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition hover:bg-violet-50 ${saved ? 'text-violet-900' : 'text-violet-900/55'}`} data-testid={`button-save-${post.id}`}><Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save'}</button></div>
    {showComments && <div className="border-t border-violet-50 bg-[#fdfbff] px-5 py-4"><div className="space-y-3">{post.comments.map((item) => <div key={item.id} className="flex gap-2.5"><Avatar user={item.user} size="sm" /><div className="rounded-2xl bg-violet-50 px-3 py-2"><p className="text-xs font-bold text-violet-950">{item.user.displayName}</p><p className="mt-0.5 text-sm text-violet-900/70">{item.text}</p></div></div>)}</div><form onSubmit={submitComment} className="mt-4 flex items-center gap-2"><input value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Add a thoughtful reply…" className="min-w-0 flex-1 rounded-xl border border-violet-100 bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-violet-900/35 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100" data-testid={`input-comment-${post.id}`} /><button disabled={!commentText.trim() || comment.isPending} className="rounded-xl bg-violet-900 p-2.5 text-white transition hover:bg-fuchsia-600 disabled:opacity-40" data-testid={`button-submit-comment-${post.id}`}><Send size={16} /></button></form></div>}
  </article>;
}

function SuggestedUsers({ users }: { users: User[] }) {
  const queryClient = useQueryClient();
  const follow = useToggleSocialFollow();
  const suggested = users.filter((user) => !user.isFollowing).slice(0, 4);
  return <section className="rounded-3xl border border-violet-100 bg-white p-5 soft-shadow" data-testid="section-suggested-users"><div className="flex items-center justify-between"><h2 className="font-display text-base font-bold text-violet-950">People to know</h2><Link href="/explore" className="text-xs font-bold text-fuchsia-600" data-testid="link-see-explore">See more</Link></div><p className="mt-1 text-xs text-violet-900/45">A few good corners of the internet.</p><div className="mt-5 space-y-4">{suggested.map((user) => <div key={user.id} className="flex items-center gap-3" data-testid={`row-suggested-user-${user.id}`}><Link href={`/profile/${user.username}`}><Avatar user={user} size="md" /></Link><div className="min-w-0 flex-1"><Link href={`/profile/${user.username}`} className="block truncate text-sm font-bold text-violet-950 hover:text-fuchsia-600" data-testid={`link-suggested-user-${user.id}`}>{user.displayName}</Link><p className="truncate text-xs text-violet-900/45">@{user.username}</p></div><button onClick={() => follow.mutate({ userId: user.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() }) })} className="rounded-xl border border-fuchsia-200 px-2.5 py-1.5 text-[11px] font-bold text-fuchsia-600 transition hover:bg-fuchsia-50" data-testid={`button-follow-${user.id}`}>{user.isFollowing ? 'Following' : 'Follow'}</button></div>)}</div>{suggested.length === 0 && <EmptyState icon={<UsersRound size={23} />} title="You found your people" body="Everyone in your orbit is already followed." />}</section>;
}

function HomePage({ data }: { data: SocialBootstrap }) {
  const [latest, setLatest] = useState(false);
  const posts = latest ? [...data.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : data.posts;
  return <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><div className="mb-8 flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-fuchsia-600">Tuesday, from your corner</p><h1 className="mt-1 font-display text-3xl font-bold tracking-[-.05em] text-violet-950 sm:text-[40px]">Good to see you, <span className="gradient-text">{data.currentUser.displayName.split(' ')[0]}.</span></h1><p className="mt-2 text-sm text-violet-900/55">Here’s what your people have been up to.</p></div><Link href="/create" className="hidden items-center gap-2 rounded-2xl border border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-900 shadow-sm transition hover:-translate-y-0.5 hover:border-fuchsia-300 sm:flex" data-testid="link-header-create"><Plus size={17} className="text-fuchsia-600" /> Share a moment</Link></div><div className="grid gap-7 xl:grid-cols-[minmax(0,680px)_300px]"><div><StoryRow stories={data.stories} /><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-xl font-bold text-violet-950">Your feed</h2><button onClick={() => setLatest((current) => !current)} className="flex items-center gap-1 text-xs font-bold text-violet-900/45 hover:text-fuchsia-600" data-testid="button-feed-filter">{latest ? 'Latest' : 'For you'} <ChevronRight size={14} /></button></div>{posts.length ? posts.map((post) => <PostCard key={post.id} post={post} />) : <EmptyState icon={<Inbox size={24} />} title="Your feed is ready for a first spark" body="Follow a few people in Explore and their small moments will land here." action={<Link href="/explore" className="gradient-ink rounded-xl px-4 py-2.5 text-xs font-bold text-white" data-testid="link-empty-explore">Find people</Link>} />}</div><div className="hidden space-y-5 xl:block"><SuggestedUsers users={data.users} /><section className="rounded-3xl bg-violet-900 p-5 text-white" data-testid="card-profile-prompt"><div className="flex items-center gap-2 text-orange-300"><Sparkles size={17} /><span className="text-[10px] font-bold uppercase tracking-[.17em]">Your space</span></div><h3 className="mt-4 font-display text-xl font-bold leading-tight">Make your profile feel like you.</h3><p className="mt-2 text-xs leading-5 text-violet-100/65">A few words can make it easier for the right people to find you.</p><Link href="/profile" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-orange-300" data-testid="link-edit-profile">Edit profile <ChevronRight size={14} /></Link></section></div></div></div>;
}

function ExplorePage({ data }: { data: SocialBootstrap }) {
  const [search, setSearch] = useState('');
  const users = useMemo(() => data.users.filter((user) => `${user.displayName} ${user.username}`.toLowerCase().includes(search.toLowerCase())), [data.users, search]);
  const posts = useMemo(() => data.posts.filter((post) => `${post.body} ${post.user.displayName}`.toLowerCase().includes(search.toLowerCase())), [data.posts, search]);
  return <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><PageHeader eyebrow="Wander around" title="Explore" subtitle="Find a new voice, a new idea, a new reason to linger." /><div className="relative mb-8 max-w-xl"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-900/35" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people and posts" className="h-12 w-full rounded-2xl border border-violet-100 bg-white pl-11 pr-4 text-sm text-violet-950 outline-none soft-shadow placeholder:text-violet-900/35 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100" data-testid="input-explore-search" /></div><div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]"><div><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold text-violet-950">Fresh from the community</h2><span className="text-xs text-violet-900/45">{posts.length} posts</span></div>{posts.length ? posts.map((post) => <PostCard key={post.id} post={post} />) : <EmptyState icon={<Search size={23} />} title="Nothing quite like that yet" body="Try a different name or phrase." />}</div><div><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold text-violet-950">People you may like</h2><span className="text-xs text-violet-900/45">{users.length} found</span></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{users.map((user) => <UserCard key={user.id} user={user} />)}</div>{users.length === 0 && <EmptyState icon={<UsersRound size={23} />} title="No people found" body="Your next favorite person may have a different spelling." />}</div></div></div>;
}

function UserCard({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const follow = useToggleSocialFollow();
  return <div className="lift rounded-3xl border border-violet-100 bg-white p-4 soft-shadow" data-testid={`card-user-${user.id}`}><div className="flex items-center gap-3"><Link href={`/profile/${user.username}`}><Avatar user={user} size="lg" /></Link><div className="min-w-0"><Link href={`/profile/${user.username}`} className="block truncate font-bold text-violet-950 hover:text-fuchsia-600" data-testid={`link-user-card-${user.id}`}>{user.displayName}</Link><p className="truncate text-xs text-violet-900/45">@{user.username}</p></div></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-violet-900/60">{user.bio || 'Finding the good in ordinary days.'}</p><div className="mt-4 flex items-center justify-between"><p className="text-[11px] text-violet-900/45"><b className="text-violet-900">{user.followers}</b> followers</p><button onClick={() => follow.mutate({ userId: user.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() }) })} className={`rounded-xl px-3 py-2 text-xs font-bold transition ${user.isFollowing ? 'bg-violet-100 text-violet-800' : 'gradient-ink text-white'}`} data-testid={`button-explore-follow-${user.id}`}>{user.isFollowing ? 'Following' : 'Follow'}</button></div></div>;
}

function CreatePage({ data }: { data: SocialBootstrap }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createPost = useCreateSocialPost();
  const [body, setBody] = useState('');
  const [image, setImage] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!body.trim() || createPost.isPending) return;
    createPost.mutate({ data: { body: body.trim(), ...(image.trim() ? { image: image.trim() } : {}) } }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() }); setLocation('/'); } });
  };
  return <div className="mx-auto max-w-3xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><PageHeader eyebrow="Put it out there" title="Create a post" subtitle="A thought, a snapshot, a tiny win — it all belongs here." /><form onSubmit={submit} className="overflow-hidden rounded-3xl border border-violet-100 bg-white soft-shadow" data-testid="form-create-post"><div className="gradient-ink h-2" /><div className="p-5 sm:p-8"><div className="flex items-center gap-3"><Avatar user={data.currentUser} size="md" online /><div><p className="text-sm font-bold text-violet-950">{data.currentUser.displayName}</p><p className="text-xs text-violet-900/45">Sharing with your people</p></div></div><textarea value={body} onChange={(event) => setBody(event.target.value)} autoFocus placeholder="What’s on your mind?" className="mt-8 min-h-[190px] w-full resize-none rounded-2xl border border-violet-100 bg-[#fcfaff] p-4 text-lg leading-8 text-violet-950 outline-none placeholder:text-violet-900/30 focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="textarea-create-body" /><div className="mt-5 rounded-2xl border border-dashed border-violet-200 p-4"><div className="flex items-center gap-2 text-sm font-bold text-violet-900"><ImageIcon size={18} className="text-fuchsia-600" /> Add a visual</div><p className="mt-1 text-xs text-violet-900/45">Paste an image URL to give your post a little texture.</p><input value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://…" className="mt-3 h-10 w-full rounded-xl border border-violet-100 px-3 text-sm outline-none focus:border-fuchsia-400" data-testid="input-create-image" />{image && <img src={image} alt="Your preview" className="mt-3 max-h-48 rounded-xl object-cover" data-testid="img-create-preview" />}</div><div className="mt-7 flex items-center justify-between gap-3"><p className="text-xs text-violet-900/40">{body.length} characters</p><button type="submit" disabled={!body.trim() || createPost.isPending} className="gradient-ink rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-lg shadow-fuchsia-300/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40" data-testid="button-publish-post">{createPost.isPending ? 'Publishing…' : 'Publish post'}</button></div>{createPost.isError && <p className="mt-4 text-center text-xs font-medium text-red-500" data-testid="status-create-error">We couldn’t publish that. Please try again.</p>}</div></form></div>;
}

function MessagesPage({ data }: { data: SocialBootstrap }) {
  const [selectedId, setSelectedId] = useState<number | undefined>(data.conversations[0]?.id);
  const [text, setText] = useState('');
  const queryClient = useQueryClient();
  const send = useSendSocialMessage();
  const conversation = data.conversations.find((item) => item.id === selectedId);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || !conversation || send.isPending) return;
    send.mutate({ data: { conversationId: conversation.id, text: text.trim() } }, { onSuccess: () => { setText(''); queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() }); } });
  };
  return <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><PageHeader eyebrow="Stay close" title="Messages" subtitle="The good conversations are usually the small ones." /><div className="grid min-h-[620px] overflow-hidden rounded-3xl border border-violet-100 bg-white soft-shadow lg:grid-cols-[285px_1fr]" data-testid="messages-panel"><div className={`border-r border-violet-100 ${conversation ? 'hidden lg:block' : 'block'}`}><div className="flex items-center justify-between border-b border-violet-100 px-5 py-4"><h2 className="font-display font-bold text-violet-950">Inbox</h2><button className="rounded-xl p-2 text-violet-900/45 hover:bg-violet-50" data-testid="button-new-message"><Plus size={18} /></button></div>{data.conversations.map((item) => <button key={item.id} onClick={() => setSelectedId(item.id)} className={`flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-violet-50 ${selectedId === item.id ? 'bg-fuchsia-50' : ''}`} data-testid={`button-conversation-${item.id}`}><Avatar user={item.user} size="md" online={item.user.online} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-violet-950">{item.user.displayName}</span><span className="mt-1 block truncate text-xs text-violet-900/45">{item.messages[item.messages.length - 1]?.text || 'Start a conversation'}</span></span>{item.unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-400 px-1.5 text-[10px] font-bold text-white">{item.unread}</span>}</button>)}</div><div className={`flex flex-col ${conversation ? 'flex' : 'hidden lg:flex'}`}>{conversation ? <><div className="flex items-center gap-3 border-b border-violet-100 px-5 py-4"><button className="mr-1 rounded-xl p-2 text-violet-900/50 hover:bg-violet-50 lg:hidden" onClick={() => setSelectedId(undefined)} data-testid="button-back-inbox"><ChevronRight className="rotate-180" size={18} /></button><Avatar user={conversation.user} size="md" online={conversation.user.online} /><div><p className="text-sm font-bold text-violet-950">{conversation.user.displayName}</p><p className="text-xs text-emerald-500">{conversation.user.online ? 'Online now' : 'Away for a bit'}</p></div><button className="ml-auto rounded-xl p-2 text-violet-900/35 hover:bg-violet-50" data-testid="button-chat-options"><MoreHorizontal size={19} /></button></div><div className="flex-1 space-y-4 overflow-y-auto bg-[#fdfbff] p-5">{conversation.messages.map((message) => <div key={message.id} className={`flex ${message.senderId === data.currentUser.id ? 'justify-end' : 'justify-start'}`} data-testid={`message-${message.id}`}><div className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.senderId === data.currentUser.id ? 'gradient-ink rounded-br-md text-white' : 'rounded-bl-md bg-violet-100 text-violet-950'}`}><p>{message.text}</p><p className={`mt-1 text-[10px] ${message.senderId === data.currentUser.id ? 'text-white/65' : 'text-violet-900/40'}`}>{timeAgo(message.createdAt)}</p></div></div>)}</div><form onSubmit={submit} className="flex items-center gap-2 border-t border-violet-100 p-4"><button type="button" className="rounded-xl p-2.5 text-violet-900/40 hover:bg-violet-50" data-testid="button-attach-message"><Paperclip size={18} /></button><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message…" className="h-11 min-w-0 flex-1 rounded-2xl border border-violet-100 bg-[#fcfaff] px-4 text-sm outline-none placeholder:text-violet-900/35 focus:border-fuchsia-400" data-testid="input-message" /><button disabled={!text.trim() || send.isPending} className="gradient-ink rounded-xl p-3 text-white disabled:opacity-40" data-testid="button-send-message"><Send size={17} /></button></form></> : <EmptyState icon={<MessageCircle size={26} />} title="Choose a conversation" body="Your next good chat is waiting in the inbox." />}</div></div></div>;
}

function NotificationsPage({ data }: { data: SocialBootstrap }) {
  const groups = data.notifications.reduce<Record<string, Notification[]>>((acc, item) => { const group = item.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10) ? 'Today' : 'Earlier'; (acc[group] ||= []).push(item); return acc; }, {});
  return <div className="mx-auto max-w-3xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><PageHeader eyebrow="Good energy" title="Activity" subtitle="A small record of the people who are thinking of you." /><div className="overflow-hidden rounded-3xl border border-violet-100 bg-white soft-shadow">{Object.keys(groups).length ? Object.entries(groups).map(([group, items]) => <div key={group}><h2 className="border-b border-violet-50 bg-[#fcfaff] px-5 py-3 text-[11px] font-bold uppercase tracking-[.16em] text-violet-900/45">{group}</h2>{items.map((item) => <div key={item.id} className={`flex items-center gap-3 border-b border-violet-50 px-5 py-4 last:border-0 ${!item.read ? 'bg-fuchsia-50/40' : ''}`} data-testid={`notification-${item.id}`}><Avatar user={item.actor} size="md" /><div className="min-w-0 flex-1 text-sm leading-6 text-violet-950"><Link href={`/profile/${item.actor.username}`} className="font-bold hover:text-fuchsia-600" data-testid={`link-notification-actor-${item.id}`}>{item.actor.displayName}</Link> <span className="text-violet-900/70">{item.text}</span><p className="text-xs text-violet-900/40">{timeAgo(item.createdAt)} ago</p></div>{!item.read && <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-500" title="Unread" />}</div>)}</div>) : <EmptyState icon={<Bell size={24} />} title="All quiet here" body="When something happens, you’ll see it here." />}</div></div>;
}

function ProfilePage({ data, user }: { data: SocialBootstrap; user: User }) {
  const queryClient = useQueryClient();
  const follow = useToggleSocialFollow();
  const isCurrent = user.id === data.currentUser.id;
  const posts = data.posts.filter((post) => post.user.id === user.id);
  return <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8 lg:px-10 lg:py-11"><div className="overflow-hidden rounded-3xl border border-violet-100 bg-white soft-shadow"><div className="gradient-ink h-32 sm:h-44" /><div className="px-5 pb-6 sm:px-8"><div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between"><Avatar user={user} size="xl" online={user.online} /><div className="flex gap-2"><button className="rounded-xl border border-violet-200 px-4 py-2 text-xs font-bold text-violet-900 hover:bg-violet-50" data-testid="button-profile-more"><MoreHorizontal size={17} /></button>{isCurrent ? <button className="rounded-xl border border-violet-200 px-4 py-2 text-xs font-bold text-violet-900 hover:bg-violet-50" data-testid="button-edit-profile">Edit profile</button> : <button onClick={() => follow.mutate({ userId: user.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetSocialBootstrapQueryKey() }) })} className={`rounded-xl px-4 py-2 text-xs font-bold ${user.isFollowing ? 'bg-violet-100 text-violet-900' : 'gradient-ink text-white'}`} data-testid={`button-profile-follow-${user.id}`}>{user.isFollowing ? 'Following' : 'Follow'}</button>}</div></div><h1 className="mt-4 font-display text-2xl font-bold tracking-[-.04em] text-violet-950" data-testid="text-profile-name">{user.displayName}</h1><p className="text-sm text-violet-900/45">@{user.username}</p>{user.bio && <p className="mt-4 max-w-xl text-sm leading-6 text-violet-900/70">{user.bio}</p>}<div className="mt-5 flex gap-6 text-sm text-violet-900/60"><span><b className="font-display text-lg text-violet-950">{user.followers}</b> followers</span><span><b className="font-display text-lg text-violet-950">{user.following}</b> following</span><span><b className="font-display text-lg text-violet-950">{posts.length}</b> posts</span></div></div></div><div className="mt-8"><h2 className="mb-4 font-display text-xl font-bold text-violet-950">Posts by {isCurrent ? 'you' : user.displayName.split(' ')[0]}</h2>{posts.length ? posts.map((post) => <PostCard key={post.id} post={post} />) : <EmptyState icon={<Camera size={24} />} title="Nothing shared yet" body="The first little moment is still to come." action={isCurrent ? <Link href="/create" className="gradient-ink rounded-xl px-4 py-2.5 text-xs font-bold text-white" data-testid="link-profile-create">Create a post</Link> : undefined} />}</div></div>;
}

function AuthLayout({ children, title, subtitle, eyebrow }: { children: ReactNode; title: string; subtitle: string; eyebrow: string }) {
  return <div className="flex min-h-[100dvh] bg-[#30204d]"><div className="relative hidden w-[43%] overflow-hidden p-12 lg:flex lg:flex-col"><div className="absolute -left-28 -top-20 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl" /><div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-orange-400/20 blur-3xl" /><Brand /><div className="relative mt-auto max-w-md"><p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-orange-300">A softer social network</p><p className="font-display text-5xl font-bold leading-[1.02] tracking-[-.06em] text-white">There’s room for your small moments.</p><p className="mt-6 text-base leading-7 text-violet-100/60">A place for the everyday stories, passing thoughts, and people that make a day feel like yours.</p></div><p className="relative mt-20 text-xs text-violet-200/40">Poppy · made for staying human</p></div><div className="flex flex-1 items-center justify-center bg-[#f8f5fc] px-5 py-10"><div className="w-full max-w-[420px]"><div className="mb-8 lg:hidden"><Link href="/" data-testid="link-auth-brand"><span className="gradient-ink inline-flex rounded-xl p-2 text-white"><Sparkles size={20} /></span></Link></div><div className="mb-8"><p className="mb-3 text-[11px] font-bold uppercase tracking-[.19em] text-fuchsia-600">{eyebrow}</p><h1 className="font-display text-4xl font-bold tracking-[-.05em] text-violet-950">{title}</h1><p className="mt-3 text-sm leading-6 text-violet-900/55">{subtitle}</p></div>{children}</div></div></div>;
}

function LoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return <AuthLayout eyebrow="Welcome back" title="Come on in." subtitle="Your people, your corner, and all the little updates you missed." > <form onSubmit={(event) => { event.preventDefault(); setLocation('/'); }} className="space-y-4" data-testid="form-login"><label className="block"><span className="mb-2 block text-xs font-bold text-violet-900/70">Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" className="h-12 w-full rounded-2xl border border-violet-100 bg-white px-4 text-sm outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="input-login-email" /></label><label className="block"><span className="mb-2 block text-xs font-bold text-violet-900/70">Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Your secret phrase" className="h-12 w-full rounded-2xl border border-violet-100 bg-white px-4 text-sm outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="input-login-password" /></label><div className="flex justify-end"><button type="button" className="text-xs font-bold text-fuchsia-600 hover:text-fuchsia-800" data-testid="button-forgot-password">Forgot password?</button></div><button type="submit" className="gradient-ink mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white shadow-lg shadow-fuchsia-300/30 transition hover:-translate-y-0.5" data-testid="button-login-submit"><LogIn size={17} /> Sign in</button><p className="pt-4 text-center text-sm text-violet-900/50">New to Poppy? <Link href="/register" className="font-bold text-fuchsia-600 hover:text-fuchsia-800" data-testid="link-register">Create an account</Link></p></form></AuthLayout>;
}

function RegisterPage() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return <AuthLayout eyebrow="Make a little room" title="Join the good stuff." subtitle="Bring your perspective. The everyday version is more than enough." ><form onSubmit={(event) => { event.preventDefault(); setLocation('/'); }} className="space-y-4" data-testid="form-register"><label className="block"><span className="mb-2 block text-xs font-bold text-violet-900/70">Your name</span><input value={name} onChange={(event) => setName(event.target.value)} required placeholder="What should people call you?" className="h-12 w-full rounded-2xl border border-violet-100 bg-white px-4 text-sm outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="input-register-name" /></label><label className="block"><span className="mb-2 block text-xs font-bold text-violet-900/70">Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" className="h-12 w-full rounded-2xl border border-violet-100 bg-white px-4 text-sm outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="input-register-email" /></label><label className="block"><span className="mb-2 block text-xs font-bold text-violet-900/70">Create a password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} placeholder="Six characters or more" className="h-12 w-full rounded-2xl border border-violet-100 bg-white px-4 text-sm outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-50" data-testid="input-register-password" /></label><button type="submit" className="gradient-ink mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white shadow-lg shadow-fuchsia-300/30 transition hover:-translate-y-0.5" data-testid="button-register-submit"><UserPlus size={17} /> Create my account</button><p className="pt-4 text-center text-sm text-violet-900/50">Already have a corner? <Link href="/login" className="font-bold text-fuchsia-600 hover:text-fuchsia-800" data-testid="link-login">Sign in</Link></p></form></AuthLayout>;
}

function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return <div className="rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-12 text-center soft-shadow" data-testid="empty-state"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-50 text-fuchsia-600">{icon}</div><h3 className="mt-5 font-display text-lg font-bold text-violet-950">{title}</h3><p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-violet-900/50">{body}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

function Router() {
  const [location] = useLocation();
  const auth = location === '/login' || location === '/register';
  if (auth) return <Switch><Route path="/login" component={LoginPage} /><Route path="/register" component={RegisterPage} /></Switch>;
  return <AppShell><Switch><Route path="/" component={HomeRoute} /><Route path="/explore" component={ExploreRoute} /><Route path="/create" component={CreateRoute} /><Route path="/messages" component={MessagesRoute} /><Route path="/notifications" component={NotificationsRoute} /><Route path="/profile/:username" component={PublicProfileRoute} /><Route path="/profile" component={ProfileRoute} /><Route component={NotFound} /></Switch></AppShell>;
}

function useSocialData() {
  const { data } = useGetSocialBootstrap({ query: { queryKey: getGetSocialBootstrapQueryKey() } });
  return data;
}

function HomeRoute() { const data = useSocialData(); return data ? <HomePage data={data} /> : null; }
function ExploreRoute() { const data = useSocialData(); return data ? <ExplorePage data={data} /> : null; }
function CreateRoute() { const data = useSocialData(); return data ? <CreatePage data={data} /> : null; }
function MessagesRoute() { const data = useSocialData(); return data ? <MessagesPage data={data} /> : null; }
function NotificationsRoute() { const data = useSocialData(); return data ? <NotificationsPage data={data} /> : null; }
function ProfileRoute() { const data = useSocialData(); return data ? <ProfilePage data={data} user={data.currentUser} /> : null; }
function PublicProfileRoute() { const { username } = useParams<{ username: string }>(); const data = useSocialData(); const user = data?.users.find((item) => item.username === username) || data?.currentUser; return data && user ? <ProfilePage data={data} user={user} /> : <EmptyState icon={<UserRound size={24} />} title="Profile not found" body="That corner of Poppy may have moved." />; }

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><RoutedErrorBoundary><Router /></RoutedErrorBoundary></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

export default App;