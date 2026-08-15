import django_filters
from .models import Product

class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category__slug', lookup_expr='iexact')
    category_id = django_filters.NumberFilter(field_name='category__id')
    brand = django_filters.CharFilter(field_name='brand__slug', lookup_expr='iexact')
    brand_id = django_filters.NumberFilter(field_name='brand__id')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    min_rating = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')
    is_featured = django_filters.BooleanFilter(field_name='is_featured')
    is_trending = django_filters.BooleanFilter(field_name='is_trending')
    is_new_arrival = django_filters.BooleanFilter(field_name='is_new_arrival')
    size = django_filters.CharFilter(method='filter_by_size')
    color = django_filters.CharFilter(method='filter_by_color')

    class Meta:
        model = Product
        fields = [
            'category', 'category_id', 'brand', 'brand_id', 'min_price',
            'max_price', 'min_rating', 'is_featured', 'is_trending',
            'is_new_arrival', 'in_stock', 'size', 'color'
        ]

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset

    def filter_by_size(self, queryset, name, value):
        if value:
            sizes = [s.strip() for s in value.split(',') if s.strip()]
            for s in sizes:
                queryset = queryset.filter(available_sizes__icontains=s)
        return queryset

    def filter_by_color(self, queryset, name, value):
        if value:
            colors = [c.strip() for c in value.split(',') if c.strip()]
            for c in colors:
                queryset = queryset.filter(available_colors__icontains=c)
        return queryset
