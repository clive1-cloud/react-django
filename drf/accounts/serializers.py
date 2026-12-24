"""
accounts/serializers.py
=======================

A *serializer* is Django REST Framework's (DRF) translator between JSON and
Python/Django objects. It works in both directions:

    React (JSON)  --->  serializer.is_valid() / .save()  --->  User row in the DB
    User row      --->  serializer.data                  --->  JSON for React

Who uses this file?
    accounts/views.py -> RegisterView sets `serializer_class = UserSerializer`.
    So every POST to /api/v1/register/ (sent by frontend-react/src/components/Register.jsx)
    passes through this class.

What React sends:      {"username": "...", "email": "...", "password": "..."}
What React gets back:  {"username": "...", "email": "..."}   (password is write-only)
On error React gets:   {"username": ["A user with that username already exists."], ...}
    Register.jsx stores that object in its `errors` state and shows each message
    under the matching input box.
"""

# Django's built-in User model (table auth_user). We don't create our own model;
# it already has username, email and a securely hashed password field.
from django.contrib.auth.models import User
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    # ModelSerializer builds fields automatically from the model listed in Meta.
    # We override `password` to add extra rules:
    password = serializers.CharField(
        write_only=True,                       # accepted in requests, NEVER sent back in responses
        min_length=8,                          # DRF returns 400 + {"password": [...]} if shorter
        style={'input_type': 'password'}       # only affects DRF's browsable API form (hides the text)
    )

    class Meta:
        model = User                                  # which Django model to read/write
        fields = ['username', 'email', 'password']    # the only fields accepted/returned

    def create(self, validated_data):
        # Called by serializer.save() after validation passed.
        # create_user automatically hashes the password.
        # (Using User.objects.create() would store the plain text password,
        #  and login through /api/v1/token/ would then always fail.)
        return User.objects.create_user(**validated_data)
