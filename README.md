# CodeAlpha SocialMedia

Full-stack social media demo built with **React + Vite** and **Django + SQLite**.

## Included
- Multiple demo users
- Profiles and follow/unfollow
- Posts, likes and comments
- Stories
- Chat/messages
- Notifications
- Demo seed data
- SQLite database
- React frontend with Vite
- Django REST API
- CORS configuration

## Run backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Backend API: http://127.0.0.1:8000/api/

## Run frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## Demo API
The frontend uses the Django API for users, posts, stories, likes, comments, follows, notifications and messages.

This is a training/demo project. Authentication is intentionally lightweight; add JWT/session authentication and production security before deployment.
