from django.urls import path
from . import views

urlpatterns = [
    path("users/", views.users),

    path("register/", views.register),
    path("login/", views.login),

    path("posts/", views.posts),
    path("posts/<int:post_id>/", views.posts),

    path("stories/", views.stories),
    path("comments/", views.comments),
    path("messages/", views.messages),
    path("notifications/", views.notifications),
    path("follow/", views.follow),
    path("like/", views.like),
]