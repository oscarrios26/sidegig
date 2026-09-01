from rest_framework import serializers
from .models import Job, ErrorLogs, JobApplicationMessage
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

class JobSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    class Meta:
        model = Job
        fields = ["id", "title", "description", "pay", "user", "city", "state", "zip_code", "created_at"]

    def get_user(self, obj):
            if not obj.user:
                return None
            return {
                "id": obj.user.id,
                "email": obj.user.email,
                "first_name": obj.user.first_name,
                "last_name": obj.user.last_name,
                "profile_picture": obj.user.profile_picture
            }

class UserSerializer(serializers.ModelSerializer):
    saved_jobs = JobSerializer(many=True, read_only=True)
    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "last_login", "date_joined",  "saved_jobs", "profile_picture", "reset_token"]
        read_only_fields = ["id", "last_login", "date_joined"]


class RegisterUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    access_token = serializers.CharField(read_only=True)
    refresh_token = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "email", "password", "first_name", "last_name", "access_token", "refresh_token"]

    def validate_email(self, value):
        normalized_email = value.lower()
        if User.objects.filter(email=normalized_email).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized_email

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(
            email=validated_data["email"],
            password=password,
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
        )

        refresh = RefreshToken.for_user(user)
        user.access_token = str(refresh.access_token)
        user.refresh_token = str(refresh)

        return user


class ErrorLogsSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = ErrorLogs
        fields = ["id", "user", "error_message"]


class MessageUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'profile_picture']

class MessageJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = ['id', 'title', 'description', 'pay', 'city', 'state']

class JobMessageSerializer(serializers.ModelSerializer):
    job = MessageJobSerializer(read_only=True)
    sender = MessageUserSerializer(read_only=True)
    recipient = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = JobApplicationMessage
        fields = [
            'id', 
            'conversation_id', 
            'job', 
            'sender', 
            'recipient', 
            'body', 
            'is_read', 
            'created_at'
        ]
        read_only_fields = ['id', 'conversation_id', 'sender', 'recipient', 'is_read', 'created_at', 'job']


class ConversationSerializer(serializers.Serializer):
    conversation_id = serializers.UUIDField()
    job = MessageJobSerializer()
    chatting_with = MessageUserSerializer()
    messages = serializers.SerializerMethodField()

    def get_messages(self, obj):
        return JobMessageSerializer(obj['message_instances'], many=True).data