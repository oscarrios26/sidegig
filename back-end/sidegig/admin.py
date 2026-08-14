from django.contrib import admin
from .serializers import  Job, SavedJobs, JobMessage, ImageUrl, VerificationString

admin.site.register(Job)
admin.site.register(SavedJobs)
admin.site.register(JobMessage)
admin.site.register(ImageUrl)
admin.site.register(VerificationString)

