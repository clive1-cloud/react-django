#!/usr/bin/env python
"""Django's command-line utility for administrative tasks.

Run from the drf/ folder (with the virtual environment active):
    python manage.py runserver         -> start the API on http://127.0.0.1:8000
    python manage.py makemigrations    -> turn model changes into migration files
    python manage.py migrate           -> apply migrations to db.sqlite3
    python manage.py createsuperuser   -> create an admin login for /admin/
    python manage.py startapp <name>   -> create a new app (like accounts, api)
"""
import os
import sys


def main():
    """Run administrative tasks."""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'drf.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
