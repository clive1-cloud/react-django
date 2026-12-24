"""
api/apps.py

App configuration. `name` must match 'api' in settings.INSTALLED_APPS.
"""
from django.apps import AppConfig


class ApiConfig(AppConfig):
    name = 'api'
