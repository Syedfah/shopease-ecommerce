from django.contrib import admin
from .models import (
    Category, Product, Cart, CartItem,
    Order, OrderItem, Review, Wishlist, Coupon
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display  = ['name', 'product_count', 'created_at']
    search_fields = ['name']

    def product_count(self, obj):
        return obj.products.filter(is_active=True).count()
    product_count.short_description = 'Products'


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display  = ['name', 'brand', 'category',
                     'price', 'stock', 'rating', 'is_active']
    list_filter   = ['category', 'is_active', 'brand']
    list_editable = ['price', 'stock', 'is_active']
    search_fields = ['name', 'brand']
    readonly_fields = ['rating', 'created_at', 'updated_at']


class OrderItemInline(admin.TabularInline):
    model         = OrderItem
    extra         = 0
    readonly_fields = ['product', 'quantity', 'price']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display  = ['id', 'user', 'status',
                     'total_price', 'phone', 'created_at']
    list_filter   = ['status', 'created_at']
    list_editable = ['status']
    search_fields = ['user__username', 'phone']
    inlines       = [OrderItemInline]
    readonly_fields = ['total_price', 'created_at']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['user', 'product', 'rating', 'created_at']
    list_filter  = ['rating']


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ['user', 'product', 'added_at']


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display  = ['code', 'discount_percent',
                     'is_active', 'used_count', 'max_uses']
    list_editable = ['is_active']


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ['user', 'created_at']
    inlines      = [CartItemInline]