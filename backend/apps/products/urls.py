from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet, BrandViewSet, ProductViewSet,
    AdminProductViewSet, ReviewViewSet, AdminReviewViewSet,
    CouponViewSet, ValidateCouponView
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'brands', BrandViewSet, basename='brand')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'admin/products', AdminProductViewSet, basename='admin-product')
router.register(r'admin/reviews', AdminReviewViewSet, basename='admin-review')
router.register(r'admin/coupons', CouponViewSet, basename='admin-coupon')

urlpatterns = [
    path('coupons/validate/', ValidateCouponView.as_view(), name='coupon-validate'),
    path('products/<int:product_pk>/reviews/', ReviewViewSet.as_view({'get': 'list', 'post': 'create'}), name='product-reviews'),
    path('products/<int:product_pk>/reviews/<int:pk>/', ReviewViewSet.as_view({'delete': 'destroy', 'put': 'update'}), name='product-review-detail'),
    path('', include(router.urls)),
]
