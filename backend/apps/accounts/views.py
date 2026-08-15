from rest_framework import generics, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Count, Sum
from .models import User, Profile, Address
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, UserSerializer,
    ChangePasswordSerializer, AddressSerializer, AdminCustomerSerializer
)
from .permissions import IsAdminUserRole

class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user, context={'request': request}).data

        return Response({
            'message': 'Account registered successfully!',
            'user': user_data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']

        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user, context={'request': request}).data

        return Response({
            'message': 'Login successful!',
            'user': user_data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_200_OK)


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        user = self.get_object()
        profile, _ = Profile.objects.get_or_create(user=user)

        # Handle user basic info
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)
        user.phone = request.data.get('phone', user.phone)
        if 'avatar' in request.FILES:
            user.avatar = request.FILES['avatar']
        user.save()

        # Handle profile fields
        profile.bio = request.data.get('bio', profile.bio)
        profile.gender = request.data.get('gender', profile.gender)
        birth_date = request.data.get('birth_date')
        if birth_date:
            profile.birth_date = birth_date
        profile.save()

        serializer = self.get_serializer(user)
        return Response(serializer.data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user

        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'old_password': ['Incorrect current password.']}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Password changed successfully.'}, status=status.HTTP_200_OK)


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    @action(detail=True, methods=['post'])
    def set_default(self, request, pk=None):
        address = self.get_object()
        Address.objects.filter(user=request.user, is_default=True).exclude(id=address.id).update(is_default=False)
        address.is_default = True
        address.save()
        return Response({'message': 'Default address updated.', 'address': AddressSerializer(address).data})


class AdminCustomerViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAdminUserRole]
    serializer_class = AdminCustomerSerializer

    def get_queryset(self):
        qs = User.objects.filter(role='CUSTOMER').annotate(
            total_orders=Count('orders', distinct=True),
            total_spent=Sum('orders__total_amount')
        ).order_by('-created_at')

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(email__icontains=search) | qs.filter(first_name__icontains=search) | qs.filter(last_name__icontains=search) | qs.filter(phone__icontains=search)

        status_filter = self.request.query_params.get('is_active')
        if status_filter is not None:
            is_active = status_filter.lower() in ('true', '1')
            qs = qs.filter(is_active=is_active)

        return qs

    @action(detail=True, methods=['post'])
    def toggle_status(self, request, pk=None):
        customer = self.get_object()
        customer.is_active = not customer.is_active
        customer.save()
        return Response({
            'message': f"Customer {'activated' if customer.is_active else 'deactivated'} successfully.",
            'is_active': customer.is_active
        })
