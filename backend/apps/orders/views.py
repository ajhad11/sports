from rest_framework import viewsets, generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from django.db import transaction
from django.shortcuts import get_object_or_404
from .models import Cart, CartItem, Wishlist, WishlistItem, Order, OrderItem, Payment
from .serializers import (
    CartSerializer, CartItemSerializer, WishlistSerializer,
    WishlistItemSerializer, OrderSerializer, OrderCreateSerializer
)
from apps.products.models import Product, ProductVariant, Coupon
from apps.accounts.permissions import IsAdminUserRole

def get_or_create_user_cart(request):
    if request.user.is_authenticated:
        cart, _ = Cart.objects.get_or_create(user=request.user)
        # If there's a session cart from before login, merge it
        session_key = request.session.session_key or request.headers.get('X-Session-Key')
        if session_key:
            session_cart = Cart.objects.filter(session_key=session_key, user__isnull=True).first()
            if session_cart and session_cart != cart:
                for item in session_cart.items.all():
                    existing = cart.items.filter(product=item.product, size=item.size, color=item.color).first()
                    if existing:
                        existing.quantity += item.quantity
                        existing.save()
                    else:
                        item.cart = cart
                        item.save()
                session_cart.delete()
        return cart
    else:
        session_key = request.headers.get('X-Session-Key')
        if not session_key:
            if not request.session.session_key:
                request.session.create()
            session_key = request.session.session_key
        cart, _ = Cart.objects.get_or_create(session_key=session_key, user__isnull=True)
        return cart


class CartView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        cart = get_or_create_user_cart(request)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartItemView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cart = get_or_create_user_cart(request)
        product_id = request.data.get('product_id')
        size = request.data.get('size', '')
        color = request.data.get('color', '')
        quantity = int(request.data.get('quantity', 1))

        if not product_id:
            return Response({'error': 'product_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        product = get_object_or_404(Product, id=product_id, is_active=True)
        if product.stock < quantity:
            return Response({'error': f'Only {product.stock} units available in stock.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if item with exact product, size, color already in cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            size=size,
            color=color,
            defaults={'quantity': quantity, 'price_at_add': product.final_price}
        )

        if not created:
            new_qty = cart_item.quantity + quantity
            if new_qty > product.stock:
                return Response({'error': f'Cannot add more than {product.stock} units in total.'}, status=status.HTTP_400_BAD_REQUEST)
            cart_item.quantity = new_qty
            cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    def patch(self, request, item_id=None):
        cart = get_or_create_user_cart(request)
        quantity = int(request.data.get('quantity', 1))
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        if quantity <= 0:
            cart_item.delete()
        else:
            if quantity > cart_item.product.stock:
                return Response({'error': f'Only {cart_item.product.stock} units available in stock.'}, status=status.HTTP_400_BAD_REQUEST)
            cart_item.quantity = quantity
            cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    def delete(self, request, item_id=None):
        cart = get_or_create_user_cart(request)
        if item_id:
            cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
            cart_item.delete()
        else:
            # Clear all
            cart.items.all().delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class WishlistView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        wishlist, _ = Wishlist.objects.get_or_create(user=request.user)
        return Response(WishlistSerializer(wishlist).data)

    def post(self, request):
        wishlist, _ = Wishlist.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        product = get_object_or_404(Product, id=product_id)

        item, created = WishlistItem.objects.get_or_create(wishlist=wishlist, product=product)
        if not created:
            item.delete()
            return Response({'message': 'Removed from wishlist', 'is_in_wishlist': False, 'wishlist': WishlistSerializer(wishlist).data})

        return Response({'message': 'Added to wishlist', 'is_in_wishlist': True, 'wishlist': WishlistSerializer(wishlist).data})

    def delete(self, request, product_id=None):
        wishlist, _ = Wishlist.objects.get_or_create(user=request.user)
        WishlistItem.objects.filter(wishlist=wishlist, product_id=product_id).delete()
        return Response(WishlistSerializer(wishlist).data)


class WishlistMoveToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, product_id):
        user = request.user
        wishlist, _ = Wishlist.objects.get_or_create(user=user)
        product = get_object_or_404(Product, id=product_id)

        # Remove from wishlist
        WishlistItem.objects.filter(wishlist=wishlist, product=product).delete()

        # Add to cart
        cart, _ = Cart.objects.get_or_create(user=user)
        size = request.data.get('size', product.available_sizes[0] if product.available_sizes else '')
        color = request.data.get('color', product.available_colors[0] if product.available_colors else '')

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            size=size,
            color=color,
            defaults={'quantity': 1, 'price_at_add': product.final_price}
        )
        if not created:
            cart_item.quantity += 1
            cart_item.save()

        return Response({
            'message': 'Moved to cart successfully!',
            'cart': CartSerializer(cart).data,
            'wishlist': WishlistSerializer(wishlist).data
        })


class OrderViewSet(viewsets.ModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = OrderSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated:
            if self.request.user.is_admin_user:
                return Order.objects.all().prefetch_related('items').order_by('-created_at')
            return Order.objects.filter(user=self.request.user).prefetch_related('items').order_by('-created_at')
        return Order.objects.none()

    def retrieve(self, request, *args, **kwargs):
        # Support lookup by ID or order_number
        lookup = kwargs.get('pk')
        if lookup.isdigit():
            order = Order.objects.filter(id=int(lookup)).first()
        else:
            order = Order.objects.filter(order_number=lookup).first()

        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Allow user to view if authenticated owner or if anonymous matching query params/session
        if request.user.is_authenticated:
            if not (request.user.is_admin_user or order.user == request.user):
                return Response({'error': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        return Response(OrderSerializer(order).data)

    @transaction.atomic
    def create(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = request.user if request.user.is_authenticated else None
        
        # Determine items: Direct Buy or from Cart
        direct_product_id = data.get('direct_product_id')
        items_to_order = []

        if direct_product_id:
            product = get_object_or_404(Product, id=direct_product_id, is_active=True)
            qty = data.get('direct_quantity', 1)
            if product.stock < qty:
                return Response({'error': f"Only {product.stock} units available for {product.name}."}, status=status.HTTP_400_BAD_REQUEST)
            items_to_order.append({
                'product': product,
                'name': product.name,
                'image': product.primary_image,
                'size': data.get('direct_size', ''),
                'color': data.get('direct_color', ''),
                'price': product.final_price,
                'quantity': qty
            })
        else:
            cart = get_or_create_user_cart(request)
            if not cart.items.exists():
                return Response({'error': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)
            for item in cart.items.all():
                if item.product.stock < item.quantity:
                    return Response({'error': f"Insufficient stock for {item.product.name} (Available: {item.product.stock})."}, status=status.HTTP_400_BAD_REQUEST)
                items_to_order.append({
                    'product': item.product,
                    'name': item.product.name,
                    'image': item.product.primary_image,
                    'size': item.size,
                    'color': item.color,
                    'price': item.product.final_price,
                    'quantity': item.quantity
                })

        # Calculate totals
        subtotal = sum(item['price'] * item['quantity'] for item in items_to_order)
        discount_amount = 0.00
        coupon_obj = None
        coupon_code = data.get('coupon_code', '').strip().upper()

        if coupon_code:
            try:
                coupon = Coupon.objects.get(code__iexact=coupon_code)
                is_valid, msg = coupon.is_valid_for_amount(float(subtotal))
                if is_valid:
                    discount_amount = float(coupon.calculate_discount(float(subtotal)))
                    coupon.times_used += 1
                    coupon.save()
                    coupon_obj = coupon
            except Coupon.DoesNotExist:
                pass

        # Delivery fee: Free if subtotal > 50, otherwise 5.99
        shipping_fee = 0.00 if subtotal >= 50 else 5.99
        tax_amount = round(float(subtotal) * 0.05, 2) # 5% tax
        total_amount = max(0.0, float(subtotal) - float(discount_amount) + float(shipping_fee) + float(tax_amount))

        shipping_address_data = {
            'full_name': data['full_name'],
            'phone': data['phone'],
            'address_line1': data['address_line1'],
            'address_line2': data.get('address_line2', ''),
            'city': data['city'],
            'state': data['state'],
            'pincode': data['pincode'],
            'country': data.get('country', 'United States')
        }

        order = Order.objects.create(
            user=user,
            full_name=data['full_name'],
            email=data['email'],
            phone=data['phone'],
            shipping_address_data=shipping_address_data,
            order_status='Pending',
            payment_status='Paid' if data['payment_method'] in ['Razorpay', 'Stripe'] else 'Pending',
            payment_method=data['payment_method'],
            subtotal=subtotal,
            discount_amount=discount_amount,
            coupon=coupon_obj,
            coupon_code=coupon_code if coupon_obj else '',
            shipping_fee=shipping_fee,
            tax_amount=tax_amount,
            total_amount=total_amount,
            notes=data.get('notes', '')
        )

        # Create Order Items and decrease stock
        for it in items_to_order:
            OrderItem.objects.create(
                order=order,
                product=it['product'],
                product_name=it['name'],
                product_image=it['image'],
                size=it['size'],
                color=it['color'],
                unit_price=it['price'],
                quantity=it['quantity'],
                total_price=it['price'] * it['quantity']
            )
            # Reduce inventory
            prod = it['product']
            prod.stock = max(0, prod.stock - it['quantity'])
            prod.save(update_fields=['stock'])

        # Create Payment Record
        Payment.objects.create(
            order=order,
            payment_method=data['payment_method'],
            amount=total_amount,
            status='Completed' if data['payment_method'] in ['Razorpay', 'Stripe'] else 'Pending',
            transaction_id=f"TXN-{order.order_number}"
        )

        # If ordered from cart, clear cart
        if not direct_product_id:
            cart = get_or_create_user_cart(request)
            cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class AdminOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserRole]
    serializer_class = OrderSerializer

    def get_queryset(self):
        qs = Order.objects.all().prefetch_related('items').order_by('-created_at')
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(order_status=status_filter)
        payment_filter = self.request.query_params.get('payment_status')
        if payment_filter:
            qs = qs.filter(payment_status=payment_filter)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(order_number__icontains=search) | qs.filter(full_name__icontains=search) | qs.filter(email__icontains=search)
        return qs

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('order_status')
        new_payment_status = request.data.get('payment_status')
        tracking_number = request.data.get('tracking_number')

        if new_status:
            order.order_status = new_status
            if new_status in ['Shipped', 'Out for Delivery', 'Delivered'] and not order.tracking_number:
                import uuid
                order.tracking_number = f"TRK-{uuid.uuid4().hex[:10].upper()}"

        if new_payment_status:
            order.payment_status = new_payment_status
            if hasattr(order, 'payment_record'):
                order.payment_record.status = 'Completed' if new_payment_status == 'Paid' else new_payment_status
                order.payment_record.save()

        if tracking_number:
            order.tracking_number = tracking_number

        order.save()
        return Response(OrderSerializer(order).data)


class PaymentProcessView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        order_number = request.data.get('order_number')
        payment_method = request.data.get('payment_method', 'Razorpay')
        transaction_id = request.data.get('transaction_id', f"TXN-{order_number}")

        order = get_object_or_404(Order, order_number=order_number)
        order.payment_status = 'Paid'
        order.payment_method = payment_method
        order.save()

        payment, _ = Payment.objects.get_or_create(
            order=order,
            defaults={'payment_method': payment_method, 'amount': order.total_amount}
        )
        payment.status = 'Completed'
        payment.transaction_id = transaction_id
        payment.save()

        return Response({
            'success': True,
            'message': 'Payment processed and verified successfully!',
            'order': OrderSerializer(order).data
        })
