from django.urls import path
from . import views
urlpatterns = [
 path("users/", views.users), path("posts/", views.posts), path("stories/", views.stories),
 path("comments/", views.comments), path("messages/", views.messages),
 path("notifications/", views.notifications), path("follow/", views.follow),
 path("like/", views.like),
]
