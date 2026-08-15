from rest_framework import serializers
from .models import Category, Brand, Product, ProductImage, ProductVariant, Review, Coupon
from apps.accounts.serializers import UserSerializer

class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)
    display_image = serializers.CharField(read_only=True)

    class Meta:
        model = Category
        fields = (
            'id', 'name', 'slug', 'description', 'image', 'image_url',
            'display_image', 'icon', 'parent', 'is_active', 'product_count',
            'created_at'
        )


class BrandSerializer(serializers.ModelSerializer):
    display_logo = serializers.CharField(read_only=True)

    class Meta:
        model = Brand
        fields = (
            'id', 'name', 'slug', 'logo', 'logo_url', 'display_logo',
            'description', 'is_featured', 'created_at'
        )


class ProductImageSerializer(serializers.ModelSerializer):
    url = serializers.CharField(read_only=True)

    class Meta:
        model = ProductImage
        fields = ('id', 'product', 'image', 'image_url', 'url', 'is_thumbnail', 'alt_text', 'display_order')
        read_only_fields = ('id',)


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ('id', 'product', 'size', 'color', 'sku', 'price_modifier', 'stock')
        read_only_fields = ('id',)


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = (
            'id', 'product', 'user', 'user_name', 'user_avatar',
            'rating', 'title', 'comment', 'is_approved', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'user', 'user_name', 'user_avatar', 'created_at', 'updated_at')

    def get_user_name(self, obj):
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return name if name else obj.user.username or obj.user.email.split('@')[0]

    def get_user_avatar(self, obj):
        if obj.user.avatar:
            return obj.user.avatar.url
        return None

    def create(self, validated_data):
        user = self.context['request'].user
        product = validated_data['product']
        # If review already exists for this user and product, update it
        review, created = Review.objects.update_or_create(
            product=product,
            user=user,
            defaults={
                'rating': validated_data.get('rating', 5),
                'title': validated_data.get('title', ''),
                'comment': validated_data.get('comment', ''),
                'is_approved': True
            }
        )
        return review


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    brand_slug = serializers.CharField(source='brand.slug', read_only=True)
    primary_image = serializers.CharField(read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'sku', 'category', 'category_name', 'category_slug',
            'brand', 'brand_name', 'brand_slug', 'short_description', 'price',
            'discount_price', 'final_price', 'discount_percentage', 'stock',
            'in_stock', 'primary_image', 'rating', 'review_count', 'available_sizes',
            'available_colors', 'is_featured', 'is_trending', 'is_new_arrival',
            'is_active', 'created_at'
        )


class ProductDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    reviews = serializers.SerializerMethodField()
    rating_distribution = serializers.SerializerMethodField()
    primary_image = serializers.CharField(read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'sku', 'category', 'brand', 'description',
            'short_description', 'price', 'discount_price', 'final_price',
            'discount_percentage', 'stock', 'in_stock', 'available_sizes',
            'available_colors', 'specifications', 'primary_image', 'images',
            'variants', 'rating', 'review_count', 'reviews', 'rating_distribution',
            'is_featured', 'is_trending', 'is_new_arrival', 'is_active', 'created_at'
        )

    def get_reviews(self, obj):
        reviews = obj.reviews.filter(is_approved=True).order_by('-created_at')[:10]
        return ReviewSerializer(reviews, many=True, context=self.context).data

    def get_rating_distribution(self, obj):
        reviews = obj.reviews.filter(is_approved=True)
        total = reviews.count()
        dist = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0}
        for r in reviews:
            dist[r.rating] = dist.get(r.rating, 0) + 1
        return dist


class ProductAdminSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    primary_image = serializers.CharField(read_only=True)

    class Meta:
        model = Product
        fields = '__all__'


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = '__all__'
