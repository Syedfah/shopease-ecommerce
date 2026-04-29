from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenObtainPairView, TokenRefreshView
)

admin.site.site_header  = 'ShopEase Admin Panel'
admin.site.site_title   = 'ShopEase'
admin.site.index_title  = 'Store Management Dashboard'

urlpatterns = [
    path('admin/',            admin.site.urls),
    path('api/auth/login/',   TokenObtainPairView.as_view(), name='login'),
    path('api/auth/refresh/', TokenRefreshView.as_view(),    name='refresh'),
    path('api/',              include('store.urls')),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)