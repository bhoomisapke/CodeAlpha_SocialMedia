from django.core.management.base import BaseCommand
from social.models import *
class Command(BaseCommand):
    def handle(self,*args,**kwargs):
        User.objects.all().delete()
        users=[]
        for name,email,bio in [
            ("bhoomi","bhoomi@example.com","Developer and social media enthusiast."),
            ("alex","alex@example.com","Photography and travel."),
            ("maya","maya@example.com","Designer and coffee lover."),
            ("rahul","rahul@example.com","Python developer."),
        ]:
            users.append(User.objects.create(username=name,email=email,bio=bio,
                avatar=f"https://i.pravatar.cc/150?u={name}"))
        Follow.objects.create(follower=users[0],following=users[1])
        Follow.objects.create(follower=users[1],following=users[2])
        p1=Post.objects.create(author=users[1],content="Welcome to the CodeAlpha SocialMedia demo!")
        p2=Post.objects.create(author=users[2],content="Building great projects with React and Django.")
        Like.objects.create(user=users[0],post=p1)
        Comment.objects.create(user=users[0],post=p1,text="Looks great!")
        Story.objects.create(author=users[1],content="Hello from today's story.")
        Story.objects.create(author=users[2],content="Working on a new design.")
        Message.objects.create(sender=users[1],receiver=users[0],text="Hi! Welcome to the demo.")
        Notification.objects.create(user=users[0],text="alex followed you.")
        self.stdout.write(self.style.SUCCESS("Demo data created."))
