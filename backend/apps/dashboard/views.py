from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Sum, Count, F, Q
from django.utils import timezone
from datetime import timedelta
from apps.accounts.permissions import IsAdminUserRole
from apps.accounts.models import User
from apps.products.models import Product, Category
from apps.orders.models import Order, OrderItem
from apps.orders.serializers import OrderSerializer
from apps.products.serializers import ProductListSerializer

class DashboardStatsView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        now = timezone.now()

        # Overall KPI metrics
        total_revenue = Order.objects.exclude(order_status='Cancelled').aggregate(total=Sum('total_amount'))['total'] or 0.00
        total_orders = Order.objects.count()
        total_customers = User.objects.filter(role='CUSTOMER').count()
        total_products = Product.objects.count()

        pending_orders = Order.objects.filter(order_status__in=['Pending', 'Confirmed', 'Processing']).count()
        completed_orders = Order.objects.filter(order_status='Delivered').count()
        cancelled_orders = Order.objects.filter(order_status='Cancelled').count()

        # Low stock products
        low_stock_qs = Product.objects.filter(stock__lte=5).select_related('category', 'brand')
        low_stock_count = low_stock_qs.count()
        low_stock_products = [
            {
                'id': p.id,
                'name': p.name,
                'sku': p.sku,
                'stock': p.stock,
                'price': str(p.price),
                'category': p.category.name if p.category else 'General',
                'image': p.primary_image
            }
            for p in low_stock_qs[:10]
        ]

        # Recent 5 Orders
        recent_orders = Order.objects.all().prefetch_related('items').order_by('-created_at')[:6]
        recent_orders_data = OrderSerializer(recent_orders, many=True).data

        # Top 5 Selling Products
        top_selling_items = OrderItem.objects.filter(
            order__order_status__in=['Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered']
        ).values('product_id', 'product_name', 'product_image').annotate(
            total_sold=Sum('quantity'),
            total_revenue=Sum('total_price')
        ).order_by('-total_sold')[:5]

        # Monthly Sales Data (Last 6 months)
        monthly_sales = []
        for i in range(5, -1, -1):
            # Calculate month range
            start_date = (now.replace(day=1) - timedelta(days=i * 30)).replace(day=1)
            next_month = (start_date + timedelta(days=32)).replace(day=1)
            
            month_orders = Order.objects.filter(
                created_at__gte=start_date,
                created_at__lt=next_month
            ).exclude(order_status='Cancelled')

            rev = month_orders.aggregate(total=Sum('total_amount'))['total'] or 0.00
            count = month_orders.count()

            monthly_sales.append({
                'month': start_date.strftime('%b %Y'),
                'revenue': float(rev),
                'orders': count
            })

        # Category sales / product breakdown
        categories = Category.objects.annotate(
            product_count=Count('products', filter=Q(products__is_active=True))
        ).values('id', 'name', 'product_count')

        # Status breakdown
        status_breakdown = {
            'Pending': Order.objects.filter(order_status='Pending').count(),
            'Confirmed': Order.objects.filter(order_status='Confirmed').count(),
            'Processing': Order.objects.filter(order_status='Processing').count(),
            'Packed': Order.objects.filter(order_status='Packed').count(),
            'Shipped': Order.objects.filter(order_status='Shipped').count(),
            'Out for Delivery': Order.objects.filter(order_status='Out for Delivery').count(),
            'Delivered': Order.objects.filter(order_status='Delivered').count(),
            'Cancelled': Order.objects.filter(order_status='Cancelled').count(),
        }

        return Response({
            'kpis': {
                'total_revenue': float(total_revenue),
                'total_orders': total_orders,
                'total_customers': total_customers,
                'total_products': total_products,
                'pending_orders': pending_orders,
                'completed_orders': completed_orders,
                'cancelled_orders': cancelled_orders,
                'low_stock_count': low_stock_count,
            },
            'low_stock_products': low_stock_products,
            'recent_orders': recent_orders_data,
            'top_selling_products': list(top_selling_items),
            'monthly_sales': monthly_sales,
            'category_breakdown': list(categories),
            'status_breakdown': status_breakdown,
        })
