from rest_framework import serializers
from .models import Cart, CartItem, Wishlist, WishlistItem, Order, OrderItem, Payment
from apps.products.models import Product, ProductVariant, Coupon
from apps.products.serializers import ProductListSerializer

class CartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source='product.id', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    product_image = serializers.CharField(source='product.primary_image', read_only=True)
    product_stock = serializers.IntegerField(source='product.stock', read_only=True)
    original_price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    discount_price = serializers.DecimalField(source='product.discount_price', max_digits=10, decimal_places=2, read_only=True)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = (
            'id', 'product', 'product_id', 'product_name', 'product_slug',
            'product_image', 'product_stock', 'original_price', 'discount_price',
            'unit_price', 'total_price', 'size', 'color', 'quantity', 'created_at'
        )
        read_only_fields = ('id', 'unit_price', 'total_price', 'created_at')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'user', 'session_key', 'total_items', 'subtotal', 'items', 'created_at', 'updated_at')


class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = WishlistItem
        fields = ('id', 'product', 'product_id', 'created_at')


class WishlistSerializer(serializers.ModelSerializer):
    items = WishlistItemSerializer(many=True, read_only=True)

    class Meta:
        model = Wishlist
        fields = ('id', 'user', 'items', 'created_at')


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = (
            'id', 'product', 'product_name', 'product_image',
            'size', 'color', 'unit_price', 'quantity', 'total_price'
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'user', 'user_email', 'full_name', 'email',
            'phone', 'shipping_address_data', 'order_status', 'payment_status',
            'payment_method', 'subtotal', 'discount_amount', 'coupon_code',
            'shipping_fee', 'tax_amount', 'total_amount', 'tracking_number',
            'notes', 'items', 'created_at', 'updated_at'
        )
        read_only_fields = (
            'id', 'order_number', 'user', 'subtotal', 'discount_amount',
            'shipping_fee', 'tax_amount', 'total_amount', 'tracking_number',
            'created_at', 'updated_at'
        )


class OrderCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=100)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    address_line1 = serializers.CharField(max_length=255)
    address_line2 = serializers.CharField(max_length=255, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100, default='United States')
    payment_method = serializers.ChoiceField(choices=['COD', 'Razorpay', 'Stripe'], default='COD')
    coupon_code = serializers.CharField(max_length=50, required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    
    # Direct buy option (bypass cart if user clicked 'Buy Now')
    direct_product_id = serializers.IntegerField(required=False)
    direct_size = serializers.CharField(required=False, allow_blank=True)
    direct_color = serializers.CharField(required=False, allow_blank=True)
    direct_quantity = serializers.IntegerField(required=False, default=1)
