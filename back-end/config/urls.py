from django.contrib import admin
from django.urls import path, include
from sidegig import views
from rest_framework_simplejwt import views as jwt_views
from rest_framework_simplejwt.views import TokenVerifyView
from rest_framework import routers
from sidegig.views import  Jobs, JobDetails, SavedList, SavedJobsList, MessageList, GetMessage, VerifyByEmail, PasswordLinkVerification, UpdatePassword, DeleteExpiredView, GetMyMessages, GetMessagesUsername, GetMessagesMainUser, UserPicture

router = routers.DefaultRouter()
router.register('jobs', Jobs)
router.register('saved', SavedList)
router.register('job-messages', MessageList)
router.register('email-verification', VerifyByEmail)
router.register('user-picture', UserPicture)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api-auth/', include('rest_framework.urls')),
    path('api/token/', jwt_views.TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', jwt_views.TokenRefreshView.as_view(), name='token_refresh'),
    path('user/signup/', views.RegisterUsersView.as_view(), name="user-signup"),
    path('user/login/', views.LoginView.as_view(), name="user-login"),
    path('verify/<int:pk>/', views.VerifyUsersView.as_view()),
    path('saved-jobs/<int:pk>/', SavedJobsList.as_view(), name='saved-jobs-list'),
    path('job-messages/<int:pk>/', GetMessage.as_view(), name='message-jobs-list'),
    path('my-messages/<int:pk>/', GetMyMessages.as_view(), name='my-messages-list'),
    path('messages-username/<str:pk>/', GetMessagesUsername.as_view(), name='my-messages-username'),
    path('messages-mainuser/<str:pk>/', GetMessagesMainUser.as_view(), name='my-messages-mainusername'),
    path('job/<int:pk>/', JobDetails.as_view(), name='job-list'),
    path('password-link-verification/<str:pk>/', PasswordLinkVerification.as_view(), name='password-link-verification'),
    path('update-password/', UpdatePassword.as_view(), name='update-password'),
    path('delete-expired/', DeleteExpiredView.as_view(), name='delete_expired'),
    path('', include(router.urls))
]
