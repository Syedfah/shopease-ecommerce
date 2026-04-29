from django.db import models
from django.contrib.auth.models import User


class Category(models.Model):
    name        = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image_url   = models.URLField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        return self.name

    def product_count(self):
        return self.products.filter(is_active=True).count()


class Product(models.Model):
    category       = models.ForeignKey(
                       Category, on_delete=models.CASCADE,
                       related_name='products')
    name           = models.CharField(max_length=200)
    brand          = models.CharField(max_length=100)
    description    = models.TextField()
    price          = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url      = models.URLField(blank=True)
    stock          = models.IntegerField(default=0)
    is_active      = models.BooleanField(default=True)
    rating         = models.DecimalField(
                       max_digits=3, decimal_places=1, default=0)
    created_at     = models.DateTimeField(auto_now_add=True)
    updated_at     = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} — {self.brand}"

    def discount_percent(self):
        if self.original_price > 0:
            return round(
                (1 - float(self.price) /
                 float(self.original_price)) * 100
            )
        return 0

    def is_in_stock(self):
        return self.stock > 0


class Cart(models.Model):
    user       = models.OneToOneField(
                   User, on_delete=models.CASCADE,
                   related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.user.username}"

    def total(self):
        return sum(
            item.subtotal()
            for item in self.cart_items.all()
        )

    def item_count(self):
        return sum(
            item.quantity
            for item in self.cart_items.all()
        )


class CartItem(models.Model):
    cart      = models.ForeignKey(
                  Cart, on_delete=models.CASCADE,
                  related_name='cart_items')
    product   = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity  = models.IntegerField(default=1)
    added_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

    def subtotal(self):
        return self.quantity * self.product.price


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending',   'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped',   'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user        = models.ForeignKey(
                    User, on_delete=models.CASCADE,
                    related_name='orders')
    status      = models.CharField(
                    max_length=20,
                    choices=STATUS_CHOICES,
                    default='pending')
    total_price = models.DecimalField(
                    max_digits=10, decimal_places=2, default=0)
    address     = models.TextField()
    phone       = models.CharField(max_length=20)
    note        = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Order #{self.id} — {self.user.username} — {self.status}"


class OrderItem(models.Model):
    order    = models.ForeignKey(
                 Order, on_delete=models.CASCADE,
                 related_name='items')
    product  = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    price    = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

    def subtotal(self):
        return self.quantity * self.price


class Review(models.Model):
    product    = models.ForeignKey(
                   Product, on_delete=models.CASCADE,
                   related_name='reviews')
    user       = models.ForeignKey(User, on_delete=models.CASCADE)
    rating     = models.IntegerField(
                   choices=[(i, i) for i in range(1, 6)])
    comment    = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ('product', 'user')

    def __str__(self):
        return (f"{self.user.username} — "
                f"{self.product.name} ({self.rating}★)")


class Wishlist(models.Model):
    user     = models.ForeignKey(
                 User, on_delete=models.CASCADE,
                 related_name='wishlist')
    product  = models.ForeignKey(Product, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'product')

    def __str__(self):
        return f"{self.user.username} — {self.product.name}"


class Coupon(models.Model):
    code            = models.CharField(max_length=20, unique=True)
    discount_percent= models.IntegerField(default=10)
    is_active       = models.BooleanField(default=True)
    max_uses        = models.IntegerField(default=100)
    used_count      = models.IntegerField(default=0)
    created_at      = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} — {self.discount_percent}% off"

    def is_valid(self):
        return self.is_active and self.used_count < self.max_uses