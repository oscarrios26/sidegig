import os
from urllib.parse import urlencode
from .serializers import (RegisterUserSerializer, JobSerializer, UserSerializer, ErrorLogsSerializer, JobMessageSerializer, ConversationSerializer)
from .models import Job, ErrorLogs, JobApplicationMessage
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
import secrets
from django.db.models import Q

User = get_user_model()

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        owner = getattr(obj, 'user', obj)
        return owner == request.user

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()

    def get_serializer_class(self):
        if self.action == "register":
            return RegisterUserSerializer
        if self.action == "create_link":
            return UserSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in ["register", "create_link"]:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]

    def perform_create(self, serializer):
        password = serializer.validated_data.pop("password", None)
        user = User.objects.create_user(password=password, **serializer.validated_data)
        serializer.instance = user

    @action(detail=False, methods=["post"], url_path="signup")
    def register(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"], url_path="verify")
    def verify_session(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['post', 'delete'], url_path='saved-jobs')
    def manage_jobs(self, request):
        user = request.user
        job_id = request.data.get('job_id')

        if not job_id:
            return Response({"error": "job_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job = Job.objects.get(id=job_id)
        except Job.DoesNotExist:
            return Response({"error": "Job not found"}, status=status.HTTP_404_NOT_FOUND)
        
        if request.method == 'POST':
            user.saved_jobs.add(job)
            return Response({"message": "Job saved successfully"}, status=status.HTTP_200_OK)

        elif request.method == 'DELETE':
            if job in user.saved_jobs.all():
                user.saved_jobs.remove(job)
                return Response({"message": "Job removed successfully"}, status=status.HTTP_200_OK)
            return Response({"message": "Job was not in your saved list"}, status=status.HTTP_400_BAD_REQUEST)
        
    @action(detail=True, methods=['get'], url_path='saved-jobs')
    def get_saved_jobs(self, request, pk=None):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        
        saved_jobs = user.saved_jobs.all()
        serializer = JobSerializer(saved_jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['post', 'delete'], url_path='profile-picture')
    def manage_picture(self, request, pk=None):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        if request.user != user:
            return Response(
                {"error": "You do not have permission to modify this profile."}, 
                status=status.HTTP_403_FORBIDDEN
            )

        if request.method == 'DELETE':

            if not user.profile_picture:
                return Response({"message": "No profile picture to delete"}, status=status.HTTP_200_OK)
            
            user.profile_picture = None  
            user.save()
            return Response({"message": "Profile picture deleted successfully"}, status=status.HTTP_200_OK)

        profile_picture = request.data.get('profile_picture')
        
        if profile_picture and str(profile_picture).strip():
            user.profile_picture = profile_picture
            user.save()
            return Response({"message": "Profile picture updated successfully"}, status=status.HTTP_200_OK)
        
        return Response({"error": "profile_picture is required"}, status=status.HTTP_400_BAD_REQUEST)

    

class PasswordResetViewSet(viewsets.ViewSet):
    queryset = User.objects.none()  
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=["post"], url_path="create-link")
    def create_link(self, request):
        email = request.data.get('email')
        
        if not email:
            return Response({"error": "email is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            user = User.objects.get(email=email)
            token = secrets.token_urlsafe(22)[:30]
            user.reset_token = token
            user.save()

            frontend_url = os.environ.get('FRONTEND_URL', 'http://localhost:3000/')
            reset_link = f"{frontend_url.rstrip('/')}/reset-password/{user.id}/{token}"


            
            send_mail(
                subject='Password Reset',
                message=f'Click the following link to reset your password: {reset_link}',
                from_email=os.environ.get('EMAIL_USER'),
                recipient_list=[email],
                fail_silently=False,
            )
            
            return Response(
                {'message': 'Check your email for instructions on resetting your password'}, 
                status=status.HTTP_200_OK
            )
            
        except User.DoesNotExist:
            return Response(
                {'error': 'No user found with that email address'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=["post"], url_path="verify-token", permission_classes=[AllowAny])
    def verify_token(self, request):
        user_id = request.data.get('userId')
        token = request.data.get('token')

        if not user_id or not token:
            return Response(
                {"error": "Both userId and token are required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(pk=user_id)
            
            if user.reset_token and user.reset_token == token:
                return Response(
                    {"message": "Token is valid", "valid": True}, 
                    status=status.HTTP_200_OK
                )
            
            return Response(
                {"error": "Invalid or expired token", "valid": False}, 
                status=status.HTTP_401_UNAUTHORIZED
            )

        except (User.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Invalid or expired token", "valid": False}, 
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=["post"], url_path="reset-password")
    def confirm_password(self, request):
        user_id = request.data.get('userId')
        token = request.data.get('token')
        new_password = request.data.get('password')

        if not all([user_id, token, new_password]):
            return Response(
                {"error": "userId, token, and password are all required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(pk=user_id)
            
            if not user.reset_token or user.reset_token != token:
                return Response(
                    {"error": "Invalid or expired token"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            user.set_password(new_password)
            user.reset_token = "" 
            user.save()
            
            return Response(
                {"message": "Password updated successfully"}, 
                status=status.HTTP_200_OK
            )

        except (User.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Invalid user identification or token"}, 
                status=status.HTTP_400_BAD_REQUEST
            )



class Jobs(viewsets.ModelViewSet):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(
            {"message": "Job deleted successfully", "code": 200}, 
            status=status.HTTP_200_OK
    )

    @action(detail=False, methods=['get'], url_path='user-jobs')
    def get_user_posted_jobs(self, request):
        user_id = request.query_params.get('user_id')
        
        if not user_id:
            return Response({"error": "user_id query parameter is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        posted_jobs = Job.objects.filter(user=user_id)
        
        serializer = self.get_serializer(posted_jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='all-jobs', permission_classes=[AllowAny], authentication_classes=[])
    def get_all_jobs(self, request):
        all_jobs = Job.objects.all()
        
        serializer = self.get_serializer(all_jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)



class ErrorLogs(viewsets.ModelViewSet):
    queryset = ErrorLogs.objects.all()
    serializer_class = ErrorLogsSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        if self.request.user and self.request.user.is_authenticated:
            serializer.save(user=self.request.user)
        else:
            serializer.save(user=None)



class JobMessages(viewsets.ModelViewSet):
    queryset = JobApplicationMessage.objects.all()
    serializer_class = JobMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request, *args, **kwargs):
        user = request.user
        
        raw_messages = JobApplicationMessage.objects.filter(
            Q(sender=user) | Q(recipient=user)
        ).select_related('sender', 'recipient', 'job').order_by('created_at')

        threads = {}
        for msg in raw_messages:
            c_id = str(msg.conversation_id)
            
            if c_id not in threads:
                chatting_with = msg.recipient if msg.sender == user else msg.sender
                
                threads[c_id] = {
                    'conversation_id': msg.conversation_id,
                    'job': msg.job,
                    'chatting_with': chatting_with,
                    'message_instances': []
                }
            
            threads[c_id]['message_instances'].append(msg)

        serializer = ConversationSerializer(threads.values(), many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def create(self, request, *args, **kwargs):
        conversation_id = request.data.get('conversation_id')
        body = request.data.get('body')
        job_id = request.data.get('job_id')
        
        sender = request.user

        if conversation_id:
            last_msg = JobApplicationMessage.objects.filter(
                conversation_id=conversation_id
            ).order_by('-created_at').first()

            if not last_msg:
                return Response({"error": "Conversation thread not found."}, status=status.HTTP_404_NOT_FOUND)

            if sender != last_msg.sender and sender != last_msg.recipient:
                return Response({"error": "Access denied to this conversation."}, status=status.HTTP_403_FORBIDDEN)

            job = last_msg.job
            recipient = last_msg.recipient if sender == last_msg.sender else last_msg.sender

        elif job_id:
            try:
                job = Job.objects.get(id=job_id)
            except Job.DoesNotExist:
                return Response({"error": "Job not found"}, status=status.HTTP_404_NOT_FOUND)

            if sender == job.user:
                return Response({"error": "You cannot start a thread on your own job listing."}, status=status.HTTP_400_BAD_REQUEST)

            recipient = job.user

            existing_message = JobApplicationMessage.objects.filter(job=job).filter(
                Q(sender=sender, recipient=recipient) | Q(sender=recipient, recipient=sender)
            ).first()
            
            conversation_id = existing_message.conversation_id if existing_message else None

        else:
            return Response({"error": "Either conversation_id or job_id must be provided."}, status=status.HTTP_400_BAD_REQUEST)

        message_instance = JobApplicationMessage(
            job=job,
            sender=sender,
            recipient=recipient,
            body=body
        )
        if conversation_id:
            message_instance.conversation_id = conversation_id
            
        message_instance.save()

        serializer = self.get_serializer(message_instance)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def get_queryset(self):
        user = self.request.user
        return JobApplicationMessage.objects.filter(
            Q(sender=user) | Q(recipient=user)
        ).order_by('conversation_id', 'created_at')


    @action(detail=False, methods=['get'], url_path='by-conversation/(?P<conversation_id>[^/.]+)')
    def by_conversation(self, request, conversation_id=None):
        user = request.user

        raw_messages = JobApplicationMessage.objects.filter(
            conversation_id=conversation_id
        ).filter(
            Q(sender=user) | Q(recipient=user)
        ).select_related('sender', 'recipient', 'job').order_by('created_at')

        if not raw_messages.exists():
            return Response(
                {"error": "Conversation not found or access denied."}, 
                status=status.HTTP_404_NOT_FOUND
            )

        threads = {}
        for msg in raw_messages:
            c_id = str(msg.conversation_id)
            
            if c_id not in threads:
                chatting_with = msg.recipient if msg.sender == user else msg.sender
                
                threads[c_id] = {
                    'conversation_id': msg.conversation_id,
                    'job': msg.job,
                    'chatting_with': chatting_with,
                    'message_instances': []
                }
            
            threads[c_id]['message_instances'].append(msg)

        serializer = ConversationSerializer(threads.values(), many=True)
        return Response(serializer.data[0], status=status.HTTP_200_OK)