from rest_framework import serializers
from .models import Job, SavedJobs, JobMessage, VerificationString, ImageUrl

from django.contrib.auth import get_user_model 

User = get_user_model()
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('username', 'password', 'email', 'date_joined', 'user_picture')

class JobSerializer(serializers.ModelSerializer):
  user = serializers.StringRelatedField()
  class Meta:
    model = Job
    fields = '__all__'
    
class SavedJobSerializer(serializers.ModelSerializer):
  SavedJobs = serializers.StringRelatedField()
  class Meta:
    model = SavedJobs
    fields = '__all__'
    
class JobMessageSerializer(serializers.ModelSerializer):
  JobMessage = serializers.StringRelatedField()
  class Meta:
    model = JobMessage
    fields = '__all__'
            
class TokenSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=255)

class ImageSerializer(serializers.ModelSerializer):
  ImageUrl = serializers.StringRelatedField()
  class Meta:
    model = ImageUrl
    fields = '__all__'
      
class VerifySerializer(serializers.Serializer):
    username = serializers.CharField(max_length=255)
    date_joined = serializers.CharField(max_length=255)
    
class VerificationStringSerializer(serializers.ModelSerializer):
  VerificationString = serializers.StringRelatedField()
  class Meta:
    model = VerificationString
    fields = '__all__'

