from django.contrib.auth.models import User
from django.db.models import Q, Avg
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import (
    Category, Product, Cart, CartItem,
    Order, OrderItem, Review, Wishlist, Coupon
)
from .serializers import (
    RegisterSerializer, UserSerializer,
    CategorySerializer, ProductSerializer,
    CartSerializer, CartItemSerializer,
    OrderSerializer, ReviewSerializer,
    WishlistSerializer, CouponSerializer,
)


# ════════════════════════════════════════════
# AUTH
# ════════════════════════════════════════════

class RegisterView(generics.CreateAPIView):
    queryset           = User.objects.all()
    serializer_class   = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()
        return Response({
            'message': 'Account created successfully!',
            'user':    UserSerializer(user).data
        }, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    return Response(UserSerializer(request.user).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    s = UserSerializer(request.user,
                       data=request.data, partial=True)
    if s.is_valid():
        s.save()
        return Response({'message': 'Profile updated!',
                         'user': s.data})
    return Response(s.errors, status=400)


# ════════════════════════════════════════════
# CATEGORIES
# ════════════════════════════════════════════

class CategoryListView(generics.ListAPIView):
    queryset           = Category.objects.all()
    serializer_class   = CategorySerializer
    permission_classes = [AllowAny]


# ════════════════════════════════════════════
# PRODUCTS
# ════════════════════════════════════════════

class ProductListView(generics.ListAPIView):
    serializer_class   = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs       = Product.objects.filter(is_active=True)
        category = self.request.query_params.get('category')
        search   = self.request.query_params.get('search')
        sort     = self.request.query_params.get('sort')
        brand    = self.request.query_params.get('brand')
        min_p    = self.request.query_params.get('min_price')
        max_p    = self.request.query_params.get('max_price')

        if category:
            qs = qs.filter(category__name__iexact=category)
        if brand:
            qs = qs.filter(brand__iexact=brand)
        if search:
            qs = qs.filter(
                Q(name__icontains=search)        |
                Q(brand__icontains=search)       |
                Q(description__icontains=search) |
                Q(category__name__icontains=search)
            )
        if min_p:
            qs = qs.filter(price__gte=float(min_p))
        if max_p:
            qs = qs.filter(price__lte=float(max_p))
        if sort == 'price_low':
            qs = qs.order_by('price')
        elif sort == 'price_high':
            qs = qs.order_by('-price')
        elif sort == 'rating':
            qs = qs.order_by('-rating')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        return qs


class ProductDetailView(generics.RetrieveAPIView):
    queryset           = Product.objects.filter(is_active=True)
    serializer_class   = ProductSerializer
    permission_classes = [AllowAny]


# ════════════════════════════════════════════
# CART
# ════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    return Response(CartSerializer(cart).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get('product_id')
    quantity   = int(request.data.get('quantity', 1))

    try:
        product = Product.objects.get(
            id=product_id, is_active=True)
    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found.'}, status=404)

    if product.stock < quantity:
        return Response(
            {'error': f'Only {product.stock} in stock.'}, status=400)

    cart, _ = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(
        cart=cart, product=product)
    if not created:
        item.quantity += quantity
    else:
        item.quantity = quantity
    item.save()

    return Response({
        'message': f'{product.name} added to cart!',
        'cart':    CartSerializer(cart).data
    })


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_cart_item(request, item_id):
    quantity = int(request.data.get('quantity', 1))
    try:
        item = CartItem.objects.get(
            id=item_id, cart__user=request.user)
    except CartItem.DoesNotExist:
        return Response({'error': 'Item not found.'}, status=404)

    if quantity < 1:
        item.delete()
        return Response({'message': 'Item removed from cart.'})

    if item.product.stock < quantity:
        return Response(
            {'error': f'Only {item.product.stock} in stock.'},
            status=400)

    item.quantity = quantity
    item.save()
    cart = Cart.objects.get(user=request.user)
    return Response(CartSerializer(cart).data)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_cart_item(request, item_id):
    try:
        item = CartItem.objects.get(
            id=item_id, cart__user=request.user)
        item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response({
            'message': 'Item removed.',
            'cart': CartSerializer(cart).data
        })
    except CartItem.DoesNotExist:
        return Response({'error': 'Item not found.'}, status=404)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_cart(request):
    try:
        cart = Cart.objects.get(user=request.user)
        cart.cart_items.all().delete()
        return Response({'message': 'Cart cleared.'})
    except Cart.DoesNotExist:
        return Response({'message': 'Cart already empty.'})


# ════════════════════════════════════════════
# ORDERS
# ════════════════════════════════════════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    data    = request.data
    address = data.get('address', '')
    phone   = data.get('phone', '')
    note    = data.get('note', '')
    coupon_code = data.get('coupon', '')

    # Get cart
    try:
        cart = Cart.objects.get(user=request.user)
        cart_items = cart.cart_items.select_related('product').all()
    except Cart.DoesNotExist:
        return Response({'error': 'Cart is empty.'}, status=400)

    if not cart_items.exists():
        return Response({'error': 'Cart is empty.'}, status=400)

    if not address or not phone:
        return Response(
            {'error': 'Address and phone are required.'}, status=400)

    # Validate stock
    for item in cart_items:
        if item.product.stock < item.quantity:
            return Response({
                'error': (f'{item.product.name} has only '
                          f'{item.product.stock} in stock.')
            }, status=400)

    # Calculate total
    total = float(cart.total())

    # Apply coupon
    if coupon_code:
        try:
            coupon = Coupon.objects.get(code=coupon_code.upper())
            if coupon.is_valid():
                discount = total * (coupon.discount_percent / 100)
                total    = total - discount
                coupon.used_count += 1
                coupon.save()
            else:
                return Response(
                    {'error': 'Coupon is expired or invalid.'}, status=400)
        except Coupon.DoesNotExist:
            return Response({'error': 'Invalid coupon code.'}, status=400)

    # Create order
    order = Order.objects.create(
        user=request.user,
        total_price=total,
        address=address,
        phone=phone,
        note=note,
    )

    # Create order items + reduce stock
    for item in cart_items:
        OrderItem.objects.create(
            order    = order,
            product  = item.product,
            quantity = item.quantity,
            price    = item.product.price,
        )
        item.product.stock -= item.quantity
        item.product.save()

    # Clear cart
    cart.cart_items.all().delete()

    return Response({
        'message':  'Order placed successfully!',
        'order_id': order.id,
        'total':    total,
        'status':   order.status,
    }, status=201)


class OrderListView(generics.ListAPIView):
    serializer_class   = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class   = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def cancel_order(request, pk):
    try:
        order = Order.objects.get(pk=pk, user=request.user)
        if order.status in ['shipped', 'delivered']:
            return Response(
                {'error': 'Cannot cancel shipped or delivered order.'},
                status=400)
        order.status = 'cancelled'
        order.save()
        return Response({'message': 'Order cancelled successfully.'})
    except Order.DoesNotExist:
        return Response({'error': 'Order not found.'}, status=404)


# ════════════════════════════════════════════
# REVIEWS
# ════════════════════════════════════════════

class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_queryset(self):
        return Review.objects.filter(
            product_id=self.kwargs['product_id'])

    def perform_create(self, serializer):
        product = Product.objects.get(
            id=self.kwargs['product_id'])
        serializer.save(
            user=self.request.user, product=product)
        # Update product average rating
        avg = Review.objects.filter(
            product=product).aggregate(
            Avg('rating'))['rating__avg']
        product.rating = round(avg, 1) if avg else 0
        product.save()


# ════════════════════════════════════════════
# WISHLIST
# ════════════════════════════════════════════

class WishlistView(generics.ListAPIView):
    serializer_class   = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_wishlist(request):
    product_id = request.data.get('product_id')
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found.'}, status=404)

    item, created = Wishlist.objects.get_or_create(
        user=request.user, product=product)
    if not created:
        item.delete()
        return Response({'message': 'Removed from wishlist.',
                         'action': 'removed'})
    return Response({'message': 'Added to wishlist.',
                     'action': 'added'}, status=201)


# ════════════════════════════════════════════
# COUPON
# ════════════════════════════════════════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def validate_coupon(request):
    code = request.data.get('code', '').upper()
    try:
        coupon = Coupon.objects.get(code=code)
        if coupon.is_valid():
            return Response({
                'valid':            True,
                'discount_percent': coupon.discount_percent,
                'message': f'{coupon.discount_percent}% discount applied!'
            })
        return Response({'valid': False,
                         'message': 'Coupon expired or fully used.'},
                        status=400)
    except Coupon.DoesNotExist:
        return Response({'valid': False,
                         'message': 'Invalid coupon code.'}, status=400)


# ════════════════════════════════════════════
# DASHBOARD
# ════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request):
    orders = Order.objects.filter(user=request.user)
    spent  = sum(
        float(o.total_price)
        for o in orders.filter(
            status__in=['confirmed', 'shipped', 'delivered'])
    )
    try:
        cart = Cart.objects.get(user=request.user)
        cart_count = cart.item_count()
    except Cart.DoesNotExist:
        cart_count = 0

    return Response({
        'total_orders':     orders.count(),
        'pending_orders':   orders.filter(status='pending').count(),
        'confirmed_orders': orders.filter(status='confirmed').count(),
        'shipped_orders':   orders.filter(status='shipped').count(),
        'delivered_orders': orders.filter(status='delivered').count(),
        'cancelled_orders': orders.filter(status='cancelled').count(),
        'total_spent':      spent,
        'cart_items':       cart_count,
        'wishlist_count':   Wishlist.objects.filter(
                              user=request.user).count(),
    })