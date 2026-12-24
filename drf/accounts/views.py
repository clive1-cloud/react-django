"""
accounts/views.py
=================

Views are the functions/classes that receive an HTTP request and return a response.
These views are connected to URLs in api/urls.py (NOT in accounts/urls.py; this
project keeps all API routes in the `api` app).

    URL                         View            Called from React
    --------------------------  --------------  ---------------------------------------
    POST /api/v1/register/      RegisterView    components/Register.jsx (plain axios)
    GET  /api/v1/protected-view/ ProtectedView  components/Dashboard/Dashboard.jsx (axioInstance)

The login endpoints (/token/ and /token/refresh/) do not need a view here: they
come ready-made from the djangorestframework-simplejwt package (see api/urls.py).
"""

from django.shortcuts import render  # unused (left over from `startapp`); harmless
from .serializers import UserSerializer
from rest_framework import generics
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


# Create your views here.

class RegisterView(generics.CreateAPIView):
    """
    Sign-up endpoint. CreateAPIView gives us a ready POST handler that:
      1. builds UserSerializer(data=request.data)
      2. calls is_valid()  -> on failure returns 400 with the field errors
      3. calls save()      -> runs UserSerializer.create() -> new user saved
      4. returns 201 Created with serializer.data (username + email)
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    # AllowAny: anyone can register. Without this, the global JWT auth in
    # settings.py would not block it anyway (DEFAULT_PERMISSION_CLASSES is not set,
    # so DRF's default AllowAny applies), but writing it makes the intent explicit.
    permission_classes = [AllowAny]


class ProtectedView(APIView):
    """
    A test endpoint that only logged-in users can reach.

    How DRF decides who the user is:
      settings.REST_FRAMEWORK['DEFAULT_AUTHENTICATION_CLASSES'] = JWTAuthentication
      -> reads the header   Authorization: Bearer <access token>
      -> if valid, request.user is that user; otherwise request.user is anonymous.
    IsAuthenticated then returns 401 Unauthorized for anonymous users.

    On the React side, axioInstance.js adds the header automatically and, on a 401,
    tries to refresh the token and repeat the request.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        response  = {
            'status' : "request was permitted"
        }

        # Response() turns the Python dict into JSON for React.
        return Response(response)
