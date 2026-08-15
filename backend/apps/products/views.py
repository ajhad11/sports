from rest_framework import viewsets, generics, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Q, Avg
from django.utils import timezone
from .models import Category, Brand, Product, ProductImage, ProductVariant, Review, Coupon
from .serializers import (
    CategorySerializer, BrandSerializer, ProductImageSerializer,
    ProductVariantSerializer, ReviewSerializer, ProductListSerializer,
    ProductDetailSerializer, ProductAdminSerializer, CouponSerializer
)
from .filters import ProductFilter
from apps.accounts.permissions import IsAdminUserRole, IsAdminOrReadOnly

class CategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        qs = Category.objects.all()
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_admin_user):
            qs = qs.filter(is_active=True)
        return qs.order_by('name')


class BrandViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    serializer_class = BrandSerializer
    pagination_class = None

    def get_queryset(self):
        return Brand.objects.all().order_by('name')


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'brand__name', 'category__name', 'sku']
    ordering_fields = ['price', 'created_at', 'rating', 'review_count', 'name']
    ordering = ['-created_at']

    def get_queryset(self):
        return Product.objects.filter(is_active=True).select_related('category', 'brand').prefetch_related('images')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductListSerializer

    def retrieve(self, request, *args, **kwargs):
        # Support retrieval by both PK (ID) and Slug
        lookup = kwargs.get('pk')
        if lookup.isdigit():
            product = self.get_queryset().filter(id=int(lookup)).first()
        else:
            product = self.get_queryset().filter(slug=lookup).first()

        if not product:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ProductDetailSerializer(product, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def featured(self, request):
        products = self.get_queryset().filter(is_featured=True)[:8]
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def trending(self, request):
        products = self.get_queryset().filter(is_trending=True)[:8]
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def new_arrivals(self, request):
        products = self.get_queryset().filter(is_new_arrival=True)[:8]
        serializer = ProductListSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def related(self, request, pk=None):
        lookup = pk
        if lookup.isdigit():
            product = self.get_queryset().filter(id=int(lookup)).first()
        else:
            product = self.get_queryset().filter(slug=lookup).first()

        if not product:
            return Response([], status=status.HTTP_200_OK)

        related_products = self.get_queryset().filter(
            category=product.category
        ).exclude(id=product.id)[:6]

        serializer = ProductListSerializer(related_products, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def suggestions(self, request):
        q = request.query_params.get('q', '').strip()
        if len(q) < 2:
            return Response([])
        products = self.get_queryset().filter(
            Q(name__icontains=q) | Q(category__name__icontains=q) | Q(brand__name__icontains=q)
        )[:6]
        data = [
            {
                'id': p.id,
                'name': p.name,
                'slug': p.slug,
                'category': p.category.name if p.category else '',
                'price': str(p.final_price),
                'image': p.primary_image
            }
            for p in products
        ]
        return Response(data)


class AdminProductViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserRole]
    serializer_class = ProductAdminSerializer

    def get_queryset(self):
        qs = Product.objects.all().select_related('category', 'brand').prefetch_related('images', 'variants')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(sku__icontains=search) | Q(category__name__icontains=search))
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category_id=category)
        stock_status = self.request.query_params.get('stock_status')
        if stock_status == 'low':
            qs = qs.filter(stock__lte=5)
        elif stock_status == 'out':
            qs = qs.filter(stock=0)
        return qs.order_by('-created_at')

    @action(detail=True, methods=['post'])
    def upload_image(self, request, pk=None):
        product = self.get_object()
        image_file = request.FILES.get('image')
        image_url = request.data.get('image_url')
        is_thumbnail = request.data.get('is_thumbnail', 'false').lower() == 'true'

        if not image_file and not image_url:
            return Response({'error': 'Image file or image_url is required.'}, status=status.HTTP_400_BAD_REQUEST)

        if is_thumbnail:
            ProductImage.objects.filter(product=product, is_thumbnail=True).update(is_thumbnail=False)

        img = ProductImage.objects.create(
            product=product,
            image=image_file,
            image_url=image_url,
            is_thumbnail=is_thumbnail,
            alt_text=request.data.get('alt_text', product.name),
            display_order=product.images.count() + 1
        )
        return Response(ProductImageSerializer(img).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], url_path='delete_image/(?P<image_id>[^/.]+)')
    def delete_image(self, request, pk=None, image_id=None):
        product = self.get_object()
        try:
            image = ProductImage.objects.get(product=product, id=image_id)
            image.delete()
            return Response({'message': 'Image deleted successfully.'})
        except ProductImage.DoesNotExist:
            return Response({'error': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        product_id = self.kwargs.get('product_pk')
        if product_id:
            return Review.objects.filter(product_id=product_id, is_approved=True)
        return Review.objects.filter(is_approved=True)

    def perform_create(self, serializer):
        product_id = self.kwargs.get('product_pk')
        product = Product.objects.get(pk=product_id)
        serializer.save(product=product, user=self.request.user)


class AdminReviewViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserRole]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        qs = Review.objects.all().select_related('user', 'product').order_by('-created_at')
        status_filter = self.request.query_params.get('status')
        if status_filter == 'approved':
            qs = qs.filter(is_approved=True)
        elif status_filter == 'pending':
            qs = qs.filter(is_approved=False)
        return qs

    @action(detail=True, methods=['post'])
    def toggle_approval(self, request, pk=None):
        review = self.get_object()
        review.is_approved = not review.is_approved
        review.save()
        return Response({
            'message': f"Review {'approved' if review.is_approved else 'hidden'} successfully.",
            'is_approved': review.is_approved
        })


class CouponViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserRole]
    serializer_class = CouponSerializer
    queryset = Coupon.objects.all().order_by('-created_at')


class ValidateCouponView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        amount = float(request.data.get('amount', 0))

        if not code:
            return Response({'valid': False, 'message': 'Please enter a coupon code.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            coupon = Coupon.objects.get(code__iexact=code)
        except Coupon.DoesNotExist:
            return Response({'valid': False, 'message': 'Invalid coupon code.'}, status=status.HTTP_404_NOT_FOUND)

        is_valid, msg = coupon.is_valid_for_amount(amount)
        if not is_valid:
            return Response({'valid': False, 'message': msg}, status=status.HTTP_400_BAD_REQUEST)

        discount_amount = coupon.calculate_discount(amount)
        new_total = max(0.0, amount - float(discount_amount))

        return Response({
            'valid': True,
            'message': f"Coupon '{coupon.code}' applied successfully!",
            'coupon': {
                'id': coupon.id,
                'code': coupon.code,
                'discount_type': coupon.discount_type,
                'discount_value': float(coupon.discount_value),
                'discount_amount': float(discount_amount),
                'new_total': round(new_total, 2)
            }
        }, status=status.HTTP_200_OK)
