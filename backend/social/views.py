from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from .models import User, Post, Story, Comment, Message, Notification, Follow, Like
import json


def body(request):
    try:
        return json.loads(request.body or "{}")
    except Exception:
        return {}


def user_data(u):
    return {
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "bio": u.bio,
        "avatar": u.avatar,
        "followers": u.followers.count(),
        "following": u.following.count(),
    }


@csrf_exempt
def register(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)

    d = body(request)
    username = d.get("username", "").strip()
    email = d.get("email", "").strip()
    password = d.get("password", "")

    if not username or not email or not password:
        return JsonResponse({"error": "All fields are required"}, status=400)

    if User.objects.filter(username=username).exists():
        return JsonResponse({"error": "Username already exists"}, status=400)

    if User.objects.filter(email=email).exists():
        return JsonResponse({"error": "Email already exists"}, status=400)

    user = User.objects.create(
        username=username,
        email=email,
        password=password,
        bio="New SocialHub member",
    )

    return JsonResponse({
        "message": "Registration successful",
        "user": user_data(user)
    }, status=201)


@csrf_exempt
def login(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)

    d = body(request)
    username = d.get("username", "").strip()
    password = d.get("password", "")

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"error": "Invalid username or password"}, status=401)

    if user.password != password:
        return JsonResponse({"error": "Invalid username or password"}, status=401)

    return JsonResponse({
        "message": "Login successful",
        "user": user_data(user)
    })


def users(request):
    data = [user_data(u) for u in User.objects.all()]
    return JsonResponse(data, safe=False)


def post_data(p):
    return {
        "id": p.id,
        "author": p.author.username,
        "author_id": p.author.id,
        "content": p.content,
        "image": p.image,
        "created_at": p.created_at,
        "likes": p.likes.count(),
        "comments": [
            {
                "id": c.id,
                "user": c.user.username,
                "text": c.text
            }
            for c in p.comments.all()
        ],
    }


@csrf_exempt
def posts(request, post_id=None):
    if request.method == "GET":

        if post_id is not None:
            try:
                post = Post.objects.select_related("author").get(id=post_id)
            except Post.DoesNotExist:
                return JsonResponse({"error": "Post not found"}, status=404)

            return JsonResponse(post_data(post))

        data = [
            post_data(p)
            for p in Post.objects.select_related("author").order_by("-created_at")
        ]

        return JsonResponse(data, safe=False)

    if request.method == "POST":
        d = body(request)

        try:
            user = User.objects.get(id=d["author_id"])
        except (User.DoesNotExist, KeyError):
            return JsonResponse({"error": "Invalid author"}, status=400)

        content = d.get("content", "").strip()

        if not content:
            return JsonResponse({"error": "Post cannot be empty"}, status=400)

        post = Post.objects.create(
            author=user,
            content=content,
            image=d.get("image", "")
        )

        return JsonResponse(post_data(post), status=201)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def like(request):
    d = body(request)

    try:
        user = User.objects.get(id=d["user_id"])
        post = Post.objects.get(id=d["post_id"])
    except (User.DoesNotExist, Post.DoesNotExist, KeyError):
        return JsonResponse({"error": "Invalid user or post"}, status=400)

    obj, created = Like.objects.get_or_create(user=user, post=post)

    if not created:
        obj.delete()

    return JsonResponse({
        "liked": created,
        "likes": post.likes.count()
    })


@csrf_exempt
def comments(request):
    if request.method != "POST":
        return JsonResponse([], safe=False)

    d = body(request)

    try:
        user = User.objects.get(id=d["user_id"])
        post = Post.objects.get(id=d["post_id"])
    except (User.DoesNotExist, Post.DoesNotExist, KeyError):
        return JsonResponse({"error": "Invalid user or post"}, status=400)

    text = d.get("text", "").strip()

    if not text:
        return JsonResponse({"error": "Comment cannot be empty"}, status=400)

    comment = Comment.objects.create(
        user=user,
        post=post,
        text=text
    )

    return JsonResponse({
        "id": comment.id,
        "message": "Comment added"
    }, status=201)


def stories(request):
    data = [
        {
            "id": s.id,
            "author": s.author.username,
            "content": s.content,
            "image": s.image,
            "created_at": s.created_at
        }
        for s in Story.objects.select_related("author").order_by("-created_at")
    ]

    return JsonResponse(data, safe=False)


@csrf_exempt
def follow(request):
    d = body(request)

    follower = User.objects.get(id=d["follower_id"])
    following = User.objects.get(id=d["following_id"])

    if follower == following:
        return JsonResponse(
            {"error": "Cannot follow yourself"},
            status=400
        )

    obj, created = Follow.objects.get_or_create(
        follower=follower,
        following=following
    )

    if not created:
        obj.delete()

    Notification.objects.create(
        user=following,
        text=f"{follower.username} "
             f"{'followed' if created else 'unfollowed'} you."
    )

    return JsonResponse({"following": created})


@csrf_exempt
def messages(request):
    if request.method == "POST":
        d = body(request)

        message = Message.objects.create(
            sender_id=d["sender_id"],
            receiver_id=d["receiver_id"],
            text=d["text"]
        )

        return JsonResponse({"id": message.id}, status=201)

    uid = request.GET.get("user_id")

    data = [
        {
            "id": m.id,
            "sender": m.sender.username,
            "receiver": m.receiver.username,
            "text": m.text,
            "created_at": m.created_at
        }
        for m in Message.objects.filter(
            Q(sender_id=uid) | Q(receiver_id=uid)
        ).order_by("created_at")
    ]

    return JsonResponse(data, safe=False)


def notifications(request):
    uid = request.GET.get("user_id")

    data = [
        {
            "id": n.id,
            "text": n.text,
            "read": n.read,
            "created_at": n.created_at
        }
        for n in Notification.objects.filter(
            user_id=uid
        ).order_by("-created_at")
    ]

    return JsonResponse(data, safe=False)