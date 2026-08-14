from django.db import models
from django.utils import timezone
from datetime import timedelta


class Job(models.Model):
  title = models.CharField(max_length=255,  null = True)
  description = models.TextField( null = True)
  pay = models.CharField(max_length=128,  null = True)
  user_id = models.CharField(max_length=128,  null = True)
  username= models.CharField(max_length=128,  null = True)
  city= models.CharField(max_length=128,  null = True)
  state= models.CharField(max_length=128,  null = True)
  zip_code= models.CharField(max_length=128, null = True)
  date_joined = models.CharField(max_length=128, null = True)
  is_saved = models.BooleanField(default=False)
  created_at = models.DateTimeField(null=True, default=timezone.now)
  def __str__(self):
    return self.title
    
    
class SavedJobs(models.Model):
  main_user_id = models.CharField(max_length=255,  null = True)
  job_id = models.CharField(max_length=255,  null = True)
  title = models.CharField(max_length=255,  null = True)
  description = models.TextField( null = True)
  pay = models.CharField(max_length=128,  null = True)
  user_id = models.CharField(max_length=128,  null = True)
  username= models.CharField(max_length=128,  null = True)
  city= models.CharField(max_length=128, null = True)
  state= models.CharField(max_length=128,  null = True)
  zip_code= models.CharField(max_length=128, null = True)
  date_joined = models.CharField(max_length=128,  null = True)
  created_at = models.CharField(max_length=128, null = True)
  saved_at = models.DateTimeField(null=True, default=timezone.now)
  class Meta:
    verbose_name_plural = "Saved jobs"
  def __str__(self):
    return str(self.title)
  
class JobMessage(models.Model):
  user_id = models.CharField(max_length=128,  null = True)
  job_id = models.CharField(max_length=128,  null = True)
  post_user_id = models.CharField(max_length=128,  null = True)
  message = models.TextField( null = True)
  username = models.CharField(max_length=128,  null = True)
  main_username = models.CharField(max_length=128,  null = True)
  conversation_id = models.CharField(max_length=128,  null = True)
  def __str__(self):
    return str(self.message)
 
  
def default_time():
    return timezone.now() + timedelta(minutes=5)

  
class VerificationString(models.Model):
  string = models.CharField(max_length=128)
  email = models.CharField(max_length=128)
  expiration_date = models.DateTimeField(default=default_time)
  
class ImageUrl(models.Model):
  image_url = models.CharField(max_length=128)
  user_id = models.CharField(max_length=128,  null = True)
  

