from typing import NoReturn
from .serializers import  JobSerializer, UserSerializer, TokenSerializer, VerifySerializer, SavedJobSerializer, JobMessageSerializer, VerificationStringSerializer, ImageSerializer
from .models import Job, SavedJobs, JobMessage, VerificationString, ImageUrl
from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.views import APIView
from rest_framework import status
import smtplib
import secrets
import string
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from django.utils import timezone



class Jobs(viewsets.ModelViewSet):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    # permission_classes = (permissions.IsAuthenticatedOrReadOnly,)
    def destroy(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        instance = Job.objects.get(id=pk)
        self.perform_destroy(instance) 
        return Response(status=status.HTTP_204_NO_CONTENT)

class JobDetails(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        jobs = Job.objects.filter(user_id=pk)
        serializer = JobSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
# class GetUserJobs(APIView):
#     def get(self, request, *args, **kwargs):
#         pk = self.kwargs['pk']
#         jobs = Job.objects.filter(user_id=pk)
#         serializer = JobSerializer(jobs, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
    
class SavedList(viewsets.ModelViewSet):
    queryset = SavedJobs.objects.all()
    serializer_class = SavedJobSerializer
    # permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

class UserPicture(viewsets.ModelViewSet):
    queryset = ImageUrl.objects.all()
    serializer_class = ImageSerializer
    # permission_classes = (permissions.IsAuthenticatedOrReadOnly,)
    def create(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid(raise_exception=True):
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        else:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
    def retrieve(self, request, *args, **kwargs):
        userId = kwargs['pk'] 
        queryset = self.queryset
        query_set = queryset.filter(user_id=userId)
        if query_set:
            serializer = self.serializer_class(query_set, many=True)
            return Response(serializer.data[0]['image_url'], status=status.HTTP_200_OK)
        else:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
    def destroy(self, request, *args, **kwargs):
        pk = kwargs['pk']
        query_set = self.queryset.filter(user_id=pk)
        first_instance = query_set.first()
        if first_instance:
            first_instance.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        else:
            return Response(status=status.HTTP_404_NOT_FOUND)

            
class SavedJobsList(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        jobs = SavedJobs.objects.filter(main_user_id=pk)
        serializer = SavedJobSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
      
class MessageList(viewsets.ModelViewSet):
    queryset = JobMessage.objects.all()
    serializer_class = JobMessageSerializer
    # permission_classes = (permissions.IsAuthenticatedOrReadOnly,)
    
class GetMessage(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        jobs = JobMessage.objects.filter(user_id=pk)
        serializer = JobMessageSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class GetMyMessages(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        # jobs = JobMessage.objects.filter(user_id=pk)
        jobs = JobMessage.objects.filter(post_user_id=pk)
        serializer = JobMessageSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
      
class GetMessagesUsername(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        # jobs = JobMessage.objects.filter(user_id=pk)
        jobs = JobMessage.objects.filter(username=pk)
        serializer = JobMessageSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class GetMessagesMainUser(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        # jobs = JobMessage.objects.filter(user_id=pk)
        jobs = JobMessage.objects.filter(main_user_id=pk)
        serializer = JobMessageSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class GetMessagesUsername(APIView):
    def get(self, request, *args, **kwargs):
        pk = self.kwargs['pk']
        # jobs = JobMessage.objects.filter(user_id=pk)
        jobs = JobMessage.objects.filter(username=pk)
        serializer = JobMessageSerializer(jobs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
      
class LoginView(generics.ListCreateAPIView):
    # This permission class will overide the global permission class setting
    # Permission checks are always run at the very start of the view, before any other code is allowed to proceed.
    # The permission class here is set to AllowAny, which overwrites the global class to allow anyone to have access to login.
    permission_classes = (permissions.AllowAny,)

    serializer_class = UserSerializer
    queryset = User.objects.all()

    def post(self, request):
        username = request.data.get("username", "")
        password = request.data.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is not None:
            # login saves the user’s ID in the session,
            # using Django’s session framework.
            login(request, user)
            refresh = RefreshToken.for_user(user)
            serializer = TokenSerializer(data={
                # using DRF JWT utility functions to generate a token
                "token": str(refresh.access_token)
                })
            serializer.is_valid()
            return Response({"token" : serializer.data})
        return Response(status=status.HTTP_401_UNAUTHORIZED)
      
      
class RegisterUsersView(generics.ListCreateAPIView):
    permission_classes = (permissions.AllowAny,)

    serializer_class = UserSerializer
    queryset = User.objects.all()

    def post(self, request):
        username = request.data.get("username", "").lower()
        password = request.data.get("password", "")
        email = request.data.get("email", "").lower()
        
        if not username or not password or not email:
            return Response(
                data={
                    "message": "username, password and email is required to register a user"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        user_email = User.objects.filter(email=email)
        if not user_email:
            new_user = User.objects.create_user(
            username=username, password=password, email=email
            )
            user = authenticate(request, username=username, password=password)
            login(request, user)
            refresh = RefreshToken.for_user(user)
            serializer = TokenSerializer(data={
            # using DRF JWT utility functions to generate a token
            "token": str(refresh.access_token)
            })
            serializer.is_valid()
            return Response({"token" : serializer.data}, status=status.HTTP_201_CREATED)
        else:
          return Response(data={"message": "email already exist."},status=status.HTTP_400_BAD_REQUEST)


class VerifyUsersView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = VerifySerializer
    

class VerifyByEmail(viewsets.ModelViewSet):
    queryset = VerificationString.objects.all()
    serializer_class = VerificationStringSerializer
    def create(self, request, *args, **kwargs):
        length = 125
        random_string = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(length))
        prefix = "http://localhost:3000/email-verification/"
        email = 'sidegig.staff2025@gmail.com'
        to_address = request.data.get("email", "").lower()
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(email, "wirt ilub hisq rsbz")
        message = MIMEMultipart()
        message["From"] = email
        message["Subject"] = "Sidegig (Password reset link)"
        message.attach(MIMEText(prefix + random_string))
        server.sendmail(email, to_address, message.as_string())
        server.quit()
        data = {
          "string": random_string,
          "email" : to_address
          }
        serializer = self.serializer_class(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(data=serializer.data, status=status.HTTP_201_CREATED)
        else:
            return Response(data=serializer.errors, status=status.HTTP_400_BAD_REQUEST)
                                

class PasswordLinkVerification(APIView):
    def get(self, request, pk, format=None):
        # verifiedString = request.data.get("id", "")s
        verificationString = VerificationString.objects.filter(string=pk)
        if verificationString:
          return Response({"username": "authenticated"},  status=status.HTTP_200_OK)
        else:
            return Response(status=status.HTTP_400_BAD_REQUEST)
        
    def delete(self, request, pk, format=None):
        try:
            instance = VerificationString.objects.get(string=pk)
            instance.delete()
            return Response(status=status.HTTP_200_OK)
        except VerificationString.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
  
  
class UpdatePassword(APIView):
    def post(self, request, *args, **kwargs):
        verificationString = request.data.get("string", "")
        password = request.data.get("password", "")
        verificationObject = VerificationString.objects.get(string=verificationString)
        user = User.objects.get(email=verificationObject.email)
        user.set_password(password)
        user.save()
        return Response(status=status.HTTP_201_CREATED)
          
          
class DeleteExpiredView(APIView):
    def get(self, request, *args, **kwargs):
      links = VerificationString.objects.all()
      for link in links:
        if link.expiration_date < timezone.now():
          link.delete()
          return Response("object deleted.", status=status.HTTP_200_OK)
      return Response("no objects found", status=status.HTTP_204_NO_CONTENT)
        