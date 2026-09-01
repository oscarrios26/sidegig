from django.db import models
from django.contrib.auth.models import (AbstractBaseUser, BaseUserManager, PermissionsMixin)
from django.utils import timezone
import uuid
from django.conf import settings
from datetime import timedelta


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("The Email field must be set")
        email = self.normalize_email(email).lower()
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True, blank=False, null=False)
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(default=timezone.now)
    saved_jobs = models.ManyToManyField("Job", blank=True, related_name="saved_by_users")
    profile_picture = models.CharField(max_length=150, blank=True)
    reset_token = models.CharField(max_length=128, blank=False, null=False)

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    def __str__(self):
        return self.email


class Job(models.Model):
    title = models.CharField(max_length=255, null=True)
    description = models.TextField(null=True)
    pay = models.CharField(max_length=128, null=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    city = models.CharField(max_length=128, null=True)
    state = models.CharField(max_length=128, null=True)
    zip_code = models.CharField(max_length=128, null=True)
    date_joined = models.CharField(max_length=128, null=True)
    created_at = models.DateTimeField(null=True, default=timezone.now)

    def __str__(self):
        return self.title


class JobMessage(models.Model):
    user_id = models.CharField(max_length=128, null=True)
    job_id = models.CharField(max_length=128, null=True)
    post_user_id = models.CharField(max_length=128, null=True)
    message = models.TextField(null=True)
    username = models.CharField(max_length=128, null=True)
    main_username = models.CharField(max_length=128, null=True)
    conversation_id = models.CharField(max_length=128, null=True)

    def __str__(self):
        return str(self.message)


def default_time():
    return timezone.now() + timedelta(minutes=5)

class ErrorLogs(models.Model):
  error_message = models.CharField(max_length=128)
  user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
  created_at = models.DateTimeField(null=True, default=timezone.now)



class JobApplicationMessage(models.Model):
    conversation_id = models.UUIDField(default=uuid.uuid4, editable=False, db_index=True)
    
    job = models.ForeignKey(
        Job, 
        on_delete=models.CASCADE, 
        related_name="messages"
    )
    
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name="sent_job_messages"
    )
    
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name="received_job_messages"
    )
    
    body = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)
    class Meta:
        ordering = ['created_at']  
        
    def __str__(self):
        return f"From {self.sender.email} regarding '{self.job.title}' at {self.created_at}"

