from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from .models import User, Post, Story, Comment, Message, Notification, Follow, Like
import json

def body(request):
    try: return json.loads(request.body or "{}")
    except: return {}

def users(request):
    data=[{"id":u.id,"username":u.username,"email":u.email,"bio":u.bio,"avatar":u.avatar,
           "followers":u.followers.count(),"following":u.following.count()} for u in User.objects.all()]
    return JsonResponse(data,safe=False)

def posts(request):
    if request.method=="GET":
        data=[{"id":p.id,"author":p.author.username,"author_id":p.author.id,"content":p.content,
               "image":p.image,"created_at":p.created_at,"likes":p.likes.count(),
               "comments":[{"id":c.id,"user":c.user.username,"text":c.text} for c in p.comments.all()]}
              for p in Post.objects.select_related("author").order_by("-created_at")]
        return JsonResponse(data,safe=False)
    d=body(request); u=User.objects.get(id=d["author_id"])
    p=Post.objects.create(author=u,content=d["content"],image=d.get("image",""))
    return JsonResponse({"id":p.id,"message":"Post created"},status=201)

@csrf_exempt
def like(request):
    d=body(request); u=User.objects.get(id=d["user_id"]); p=Post.objects.get(id=d["post_id"])
    obj,created=Like.objects.get_or_create(user=u,post=p)
    if not created: obj.delete()
    return JsonResponse({"liked":created,"likes":p.likes.count()})

@csrf_exempt
def comments(request):
    if request.method=="POST":
        d=body(request); c=Comment.objects.create(user_id=d["user_id"],post_id=d["post_id"],text=d["text"])
        return JsonResponse({"id":c.id,"message":"Comment added"},status=201)
    return JsonResponse([] ,safe=False)

def stories(request):
    data=[{"id":s.id,"author":s.author.username,"content":s.content,"image":s.image,"created_at":s.created_at}
          for s in Story.objects.select_related("author").order_by("-created_at")]
    return JsonResponse(data,safe=False)

@csrf_exempt
def follow(request):
    d=body(request); follower=User.objects.get(id=d["follower_id"]); following=User.objects.get(id=d["following_id"])
    if follower==following: return JsonResponse({"error":"Cannot follow yourself"},status=400)
    obj,created=Follow.objects.get_or_create(follower=follower,following=following)
    if not created: obj.delete()
    Notification.objects.create(user=following,text=f"{follower.username} {'followed' if created else 'unfollowed'} you.")
    return JsonResponse({"following":created})

@csrf_exempt
def messages(request):
    d=body(request) if request.method=="POST" else {}
    if request.method=="POST":
        m=Message.objects.create(sender_id=d["sender_id"],receiver_id=d["receiver_id"],text=d["text"])
        return JsonResponse({"id":m.id},status=201)
    uid=d.get("user_id") or request.GET.get("user_id")
    data=[{"id":m.id,"sender":m.sender.username,"receiver":m.receiver.username,"text":m.text,"created_at":m.created_at}
          for m in Message.objects.filter(Q(sender_id=uid)|Q(receiver_id=uid)).order_by("created_at")]
    return JsonResponse(data,safe=False)

def notifications(request):
    uid=request.GET.get("user_id")
    data=[{"id":n.id,"text":n.text,"read":n.read,"created_at":n.created_at}
          for n in Notification.objects.filter(user_id=uid).order_by("-created_at")]
    return JsonResponse(data,safe=False)
