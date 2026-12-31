"""
api/urls.py
===========

All REST API routes of the project. drf/urls.py includes this file under the
prefix `api/v1/`, so every path below is really  http://127.0.0.1:8000/api/v1/<path>.

On the React side the same prefix is stored once in frontend-react/.env:
    VITE_BACKEND_BASE_API=http://127.0.0.1:8000/api/v1/
and axioInstance.js uses it as `baseURL`, so React code can call e.g.
axioInstance.post('token/refresh/').
"""

from django.urls import path
# Import the views of the `accounts` app under a short alias.
from accounts import views as UserViews
# Ready-made JWT login views from djangorestframework-simplejwt.
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import StockPredictionAPIView



urlpatterns = [ 
    # POST {username, email, password} -> creates a user (Register.jsx)
    path('register/', UserViews.RegisterView.as_view()),

    # POST {username, password} -> {"access": "...", "refresh": "..."}  (Login.jsx)
    # The access token proves who you are on each request (lifetime set in settings.SIMPLE_JWT).
    # The refresh token is only used to get a new access token.
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),

    # POST {refresh: "..."} -> {"access": "<new token>"}  (axioInstance.js response interceptor)
    path('token/refresh/',TokenRefreshView.as_view(), name='token_refresh'),

    # GET with header "Authorization: Bearer <access>" -> {"status": ...}  (Dashboard.jsx)
    path('protected-view/', UserViews.ProtectedView.as_view()),

    # POST {"ticker": "GOOG"} -> {"status": "success", "plot_img", "plot_100_dma",
    #   "plot_200_dma", "plot_prediction" (image addresses), "mse", "rmse", "r2"}
    # The charts are saved in media/ (api/views.py, called by Dashboard.jsx).
    # 404 {"error": ...} when Yahoo Finance has no data for the ticker.
    path('predict/', StockPredictionAPIView.as_view(), name='stock_prediction')
 ]
