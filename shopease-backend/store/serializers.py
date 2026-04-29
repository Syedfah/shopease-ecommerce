from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    Category, Product, Cart, CartItem,
    Order, OrderItem, Review, Wishlist, Coupon
)


class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, min_length=4)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['id', 'username', 'email',
                  'first_name', 'last_name',
                  'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError(
                "Passwords do not match.")
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ['id', 'username', 'email',
                  'first_name', 'last_name']


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model  = Category
        fields = ['id', 'name', 'description',
                  'image_url', 'product_count']

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductSerializer(serializers.ModelSerializer):
    category_name    = serializers.CharField(
                         source='category.name', read_only=True)
    discount_percent = serializers.SerializerMethodField()
    review_count     = serializers.SerializerMethodField()
    is_in_stock      = serializers.SerializerMethodField()

    class Meta:
        model  = Product
        fields = ['id', 'name', 'brand', 'category',
                  'category_name', 'description', 'price',
                  'original_price', 'image_url', 'stock',
                  'is_active', 'rating', 'discount_percent',
                  'review_count', 'is_in_stock', 'created_at']

    def get_discount_percent(self, obj):
        return obj.discount_percent()

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_is_in_stock(self, obj):
        return obj.is_in_stock()


class CartItemSerializer(serializers.ModelSerializer):
    product_name  = serializers.CharField(
                      source='product.name', read_only=True)
    product_image = serializers.CharField(
                      source='product.image_url', read_only=True)
    product_price = serializers.DecimalField(
                      source='product.price',
                      max_digits=10, decimal_places=2,
                      read_only=True)
    subtotal      = serializers.SerializerMethodField()

    class Meta:
        model  = CartItem
        fields = ['id', 'product', 'product_name',
                  'product_image', 'product_price',
                  'quantity', 'subtotal', 'added_at']

    def get_subtotal(self, obj):
        return float(obj.subtotal())


class CartSerializer(serializers.ModelSerializer):
    cart_items  = CartItemSerializer(many=True, read_only=True)
    total       = serializers.SerializerMethodField()
    item_count  = serializers.SerializerMethodField()

    class Meta:
        model  = Cart
        fields = ['id', 'cart_items', 'total',
                  'item_count', 'created_at']

    def get_total(self, obj):
        return float(obj.total())

    def get_item_count(self, obj):
        return obj.item_count()


class OrderItemSerializer(serializers.ModelSerializer):
    product_name  = serializers.CharField(
                      source='product.name', read_only=True)
    product_image = serializers.CharField(
                      source='product.image_url', read_only=True)
    subtotal      = serializers.SerializerMethodField()

    class Meta:
        model  = OrderItem
        fields = ['id', 'product', 'product_name',
                  'product_image', 'quantity',
                  'price', 'subtotal']

    def get_subtotal(self, obj):
        return float(obj.subtotal())


class OrderSerializer(serializers.ModelSerializer):
    items    = OrderItemSerializer(many=True, read_only=True)
    username = serializers.CharField(
                 source='user.username', read_only=True)

    class Meta:
        model  = Order
        fields = ['id', 'user', 'username', 'status',
                  'total_price', 'address', 'phone',
                  'note', 'items', 'created_at']
        read_only_fields = ['id', 'user',
                            'total_price', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
                 source='user.username', read_only=True)

    class Meta:
        model  = Review
        fields = ['id', 'username', 'product',
                  'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class WishlistSerializer(serializers.ModelSerializer):
    product_name  = serializers.CharField(
                      source='product.name', read_only=True)
    product_price = serializers.DecimalField(
                      source='product.price',
                      max_digits=10, decimal_places=2,
                      read_only=True)
    product_image = serializers.CharField(
                      source='product.image_url', read_only=True)

    class Meta:
        model  = Wishlist
        fields = ['id', 'product', 'product_name',
                  'product_price', 'product_image', 'added_at']
        read_only_fields = ['id', 'added_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Coupon
        fields = ['id', 'code', 'discount_percent', 'is_active']