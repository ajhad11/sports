from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CartView, CartItemView, WishlistView, WishlistMoveToCartView,
    OrderViewSet, AdminOrderViewSet, PaymentProcessView
)

router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'admin/orders', AdminOrderViewSet, basename='admin-order')

urlpatterns = [
    # Cart endpoints
    path('cart/', CartView.as_view(), name='cart-detail'),
    path('cart/items/', CartItemView.as_view(), name='cart-items-add'),
    path('cart/items/<int:item_id>/', CartItemView.as_view(), name='cart-items-modify'),
    path('cart/clear/', CartItemView.as_view(), name='cart-clear'),

    # Wishlist endpoints
    path('wishlist/', WishlistView.as_view(), name='wishlist-detail'),
    path('wishlist/<int:product_id>/', WishlistView.as_view(), name='wishlist-remove'),
    path('wishlist/<int:product_id>/move-to-cart/', WishlistMoveToCartView.as_view(), name='wishlist-move-to-cart'),

    # Payment simulation
    path('payments/process/', PaymentProcessView.as_view(), name='payment-process'),

    # Orders routes
    path('', include(router.urls)),
]
