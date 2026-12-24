"""
accounts/models.py

No custom models: this app uses Django's built-in User model
(django.contrib.auth.models.User), so no new table is needed.
If you later need extra user data (phone, avatar...), create a Profile model
here with a OneToOneField to User, then run makemigrations + migrate.
"""
from django.db import models

# Create your models here.
