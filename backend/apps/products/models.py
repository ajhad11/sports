from django.db import models
from django.utils.text import slugify
from django.conf import settings
import random
import string

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    image_url = models.URLField(blank=True, null=True)
    icon = models.CharField(max_length=50, blank=True, null=True, help_text="React-icons or lucide icon name")
    parent = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='children')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def product_count(self):
        return self.products.filter(is_active=True).count()

    @property
    def display_image(self):
        if self.image:
            return self.image.url
        return self.image_url or ''

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    logo = models.ImageField(upload_to='brands/', blank=True, null=True)
    logo_url = models.URLField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def display_logo(self):
        if self.logo:
            return self.logo.url
        return self.logo_url or ''

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    sku = models.CharField(max_length=60, unique=True, blank=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    description = models.TextField()
    short_description = models.CharField(max_length=500, blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    stock = models.PositiveIntegerField(default=10)
    
    # Store variations and specifications
    available_sizes = models.JSONField(default=list, blank=True, help_text="List of available sizes e.g. ['S', 'M', 'L'] or ['8', '9', '10']")
    available_colors = models.JSONField(default=list, blank=True, help_text="List of available colors e.g. ['Black', 'Blue', 'White']")
    specifications = models.JSONField(default=dict, blank=True, help_text="Dictionary of key-value specs")
    
    is_featured = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    is_new_arrival = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    
    # Pre-calculated aggregates
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    review_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['sku']),
            models.Index(fields=['price']),
            models.Index(fields=['is_active', 'is_featured']),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name)
            slug = base_slug
            counter = 1
            while Product.objects.filter(slug=slug).exclude(id=self.id).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        if not self.sku:
            prefix = (self.category.name[:3] if self.category else 'SPT').upper()
            random_suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
            self.sku = f"{prefix}-{random_suffix}"
        super().save(*args, **kwargs)

    @property
    def discount_percentage(self):
        if self.discount_price and self.price > self.discount_price:
            diff = self.price - self.discount_price
            return int(round((diff / self.price) * 100))
        return 0

    @property
    def final_price(self):
        return self.discount_price if (self.discount_price and self.discount_price < self.price) else self.price

    @property
    def in_stock(self):
        return self.stock > 0

    @property
    def primary_image(self):
        primary = self.images.filter(is_thumbnail=True).first() or self.images.first()
        if primary:
            return primary.image_url or (primary.image.url if primary.image else '')
        return ''

    def update_rating_stats(self):
        reviews = self.reviews.filter(is_approved=True)
        count = reviews.count()
        if count > 0:
            avg = sum(r.rating for r in reviews) / count
            self.rating = round(avg, 2)
            self.review_count = count
        else:
            self.rating = 0.00
            self.review_count = 0
        self.save(update_fields=['rating', 'review_count'])

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    image_url = models.URLField(blank=True, null=True)
    is_thumbnail = models.BooleanField(default=False)
    alt_text = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['display_order', 'id']

    @property
    def url(self):
        if self.image:
            return self.image.url
        return self.image_url or ''

    def __str__(self):
        return f"Image for {self.product.name} (order: {self.display_order})"


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    size = models.CharField(max_length=50, blank=True, null=True)
    color = models.CharField(max_length=50, blank=True, null=True)
    sku = models.CharField(max_length=60, blank=True, null=True)
    price_modifier = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    stock = models.PositiveIntegerField(default=5)

    def save(self, *args, **kwargs):
        if not self.sku and self.product:
            parts = [self.product.sku]
            if self.size: parts.append(self.size.replace(' ', ''))
            if self.color: parts.append(self.color.replace(' ', ''))
            self.sku = '-'.join(parts)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.product.name} - {self.size or 'No Size'} / {self.color or 'No Color'}"


class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(choices=[(i, i) for i in range(1, 6)], default=5)
    title = models.CharField(max_length=200, blank=True)
    comment = models.TextField()
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ('product', 'user')

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.product.update_rating_stats()

    def delete(self, *args, **kwargs):
        product = self.product
        super().delete(*args, **kwargs)
        product.update_rating_stats()

    def __str__(self):
        return f"{self.user.email} - {self.product.name} ({self.rating}*)"


class Coupon(models.Model):
    DISCOUNT_TYPE_CHOICES = (
        ('PERCENTAGE', 'Percentage Discount'),
        ('FIXED', 'Fixed Amount Discount'),
    )

    code = models.CharField(max_length=50, unique=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPE_CHOICES, default='PERCENTAGE')
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    max_discount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    start_date = models.DateTimeField(null=True, blank=True)
    expiry_date = models.DateTimeField(null=True, blank=True)
    usage_limit = models.PositiveIntegerField(default=100)
    times_used = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_valid_for_amount(self, amount):
        from decimal import Decimal
        amt = Decimal(str(amount))
        if not self.is_active:
            return False, "This coupon is no longer active."
        if self.times_used >= self.usage_limit:
            return False, "This coupon has reached its maximum usage limit."
        if amt < self.min_order_amount:
            return False, f"Minimum order amount of ${self.min_order_amount:.2f} is required for this coupon."
        return True, "Coupon is valid."

    def calculate_discount(self, amount):
        from decimal import Decimal
        amt = Decimal(str(amount))
        if self.discount_type == 'PERCENTAGE':
            discount = (amt * self.discount_value) / Decimal('100')
            if self.max_discount and discount > self.max_discount:
                discount = self.max_discount
            return round(discount, 2)
        else:
            return min(self.discount_value, amt)

    def __str__(self):
        return f"{self.code} ({self.discount_value}{'%' if self.discount_type == 'PERCENTAGE' else '$'} off)"
