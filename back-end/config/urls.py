from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt import views as jwt_views
from rest_framework import routers
from sidegig.views import Jobs, UserViewSet, PasswordResetViewSet, ErrorLogs, JobMessages

router = routers.DefaultRouter()
router.register("users", UserViewSet)
router.register("password-reset", PasswordResetViewSet, basename='password-reset')
router.register("jobs", Jobs)
router.register("error-logs", ErrorLogs)
router.register("messages", JobMessages)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api-auth/", include("rest_framework.urls")),
    path("api/token/", jwt_views.TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", jwt_views.TokenRefreshView.as_view(), name="token_refresh"),
    path("", include(router.urls)),
]
