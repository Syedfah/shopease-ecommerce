from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/',         views.RegisterView.as_view(),    name='register'),
    path('auth/profile/',          views.profile_view,               name='profile'),
    path('auth/profile/update/',   views.update_profile,             name='update_profile'),

    # Categories
    path('categories/',            views.CategoryListView.as_view(), name='categories'),

    # Products
    path('products/',              views.ProductListView.as_view(),  name='products'),
    path('products/<int:pk>/',     views.ProductDetailView.as_view(),name='product_detail'),

    # Reviews
    path('products/<int:product_id>/reviews/',
         views.ReviewListCreateView.as_view(), name='reviews'),

    # Cart
    path('cart/',                  views.get_cart,          name='cart'),
    path('cart/add/',              views.add_to_cart,       name='add_to_cart'),
    path('cart/update/<int:item_id>/', views.update_cart_item, name='update_cart'),
    path('cart/remove/<int:item_id>/', views.remove_cart_item, name='remove_cart'),
    path('cart/clear/',            views.clear_cart,        name='clear_cart'),

    # Orders
    path('orders/',                views.OrderListView.as_view(),   name='orders'),
    path('orders/<int:pk>/',       views.OrderDetailView.as_view(), name='order_detail'),
    path('orders/create/',         views.create_order,              name='create_order'),
    path('orders/<int:pk>/cancel/',views.cancel_order,              name='cancel_order'),

    # Wishlist
    path('wishlist/',              views.WishlistView.as_view(),    name='wishlist'),
    path('wishlist/toggle/',       views.toggle_wishlist,           name='toggle_wishlist'),

    # Coupon
    path('coupon/validate/',       views.validate_coupon,           name='validate_coupon'),

    # Dashboard
    path('dashboard/',             views.dashboard,                 name='dashboard'),
]