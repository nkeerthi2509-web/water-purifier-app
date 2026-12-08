
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';

import { auth, db } from '../lib/firebase';

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  stock: number;
};

type CartItem = {
  product: Product;
  quantity: number;
};

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};

export default function HomeScreen() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  // Load products from Firebase
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'products'));

        const productList: Product[] = snapshot.docs
          .map((item) => {
            const data = item.data();

            return {
              id: item.id,
              name: data.name || 'Water Purifier',
              category: data.category || 'Water Purifier',
              price: Number(data.price || 0),
              description: data.description || '',
              stock: Number(data.stock || 0),
            };
          })
          .filter((product) => product.stock > 0);

        setProducts(productList);
      } catch (error: any) {
        Alert.alert('Error', error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Listen to customer orders
  useEffect(() => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setOrders([]);
      return;
    }

    const ordersQuery = query(
      collection(db, 'orders'),
      where('customerId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Order[];

        setOrders(orderList);
      },
      (error) => {
        Alert.alert('Orders Error', error.message);
      }
    );

    return () => unsubscribe();
  }, []);

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalAmount = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // Add product to cart
  const addToCart = (product: Product) => {
    const existingItem = cart.find(
      (item) => item.product.id === product.id
    );

    if (existingItem && existingItem.quantity >= product.stock) {
      Alert.alert('Stock Limit', 'Available stock limit reached.');
      return;
    }

    setCart((currentCart) => {
      const found = currentCart.find(
        (item) => item.product.id === product.id
      );

      if (found) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { product, quantity: 1 }];
    });

    Alert.alert('Success', 'Product added to cart!');
  };

  // Increase quantity
  const increaseQuantity = (productId: string) => {
    const product = products.find(
      (item) => item.id === productId
    );

    const cartItem = cart.find(
      (item) => item.product.id === productId
    );

    if (!product || !cartItem) return;

    if (cartItem.quantity >= product.stock) {
      Alert.alert('Stock Limit', 'Available stock limit reached.');
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (productId: string) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Place order
  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Please add products first.');
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert('Login Required', 'Please login again.');
      return;
    }

    try {
      setCheckingOut(true);

      const orderData = {
        customerId: currentUser.uid,
        customerEmail: currentUser.email || '',
        customerName: currentUser.displayName || '',
        items: cart.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
        })),
        totalAmount,
        status: 'Pending',
        paymentStatus: 'Pending',
        createdAt: serverTimestamp(),
      };

      const orderRef = await addDoc(
        collection(db, 'orders'),
        orderData
      );

      setCart([]);
      setShowCart(false);

      Alert.alert(
        'Order Placed Successfully!',
        `Your order ID is:\n${orderRef.id}\n\nTotal: ₹${totalAmount.toLocaleString('en-IN')}`
      );
    } catch (error: any) {
      Alert.alert('Checkout Error', error.message);
    } finally {
      setCheckingOut(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Logout Error', error.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0077B6" />
        <Text>Loading Products...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>AquaPure 💧</Text>
          <Text style={styles.tagline}>
            Pure Water. Healthy Life.
          </Text>
        </View>

        <Pressable
          style={styles.cart}
          onPress={() => setShowCart(!showCart)}
        >
          <Text style={styles.cartText}>
            🛒 Cart ({cartCount})
          </Text>
        </Pressable>
      </View>

      {showCart ? (
        <View style={styles.cartSection}>
          <Text style={styles.sectionTitle}>
            My Shopping Cart
          </Text>

          {cart.length === 0 ? (
            <Text style={styles.empty}>
              Your cart is empty.
            </Text>
          ) : (
            <>
              {cart.map((item) => (
                <View
                  style={styles.cartItem}
                  key={item.product.id}
                >
                  <Text style={styles.productName}>
                    {item.product.name}
                  </Text>

                  <Text style={styles.price}>
                    ₹{item.product.price.toLocaleString('en-IN')}
                  </Text>

                  <View style={styles.quantityRow}>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() =>
                        decreaseQuantity(item.product.id)
                      }
                    >
                      <Text style={styles.quantityText}>−</Text>
                    </Pressable>

                    <Text style={styles.quantity}>
                      {item.quantity}
                    </Text>

                    <Pressable
                      style={styles.quantityButton}
                      onPress={() =>
                        increaseQuantity(item.product.id)
                      }
                    >
                      <Text style={styles.quantityText}>+</Text>
                    </Pressable>
                  </View>

                  <Text style={styles.subtotal}>
                    Subtotal: ₹
                    {(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </Text>
                </View>
              ))}

              <Text style={styles.total}>
                Total Amount: ₹
                {totalAmount.toLocaleString('en-IN')}
              </Text>

              <Pressable
                style={styles.checkoutButton}
                onPress={handleCheckout}
                disabled={checkingOut}
              >
                <Text style={styles.addButtonText}>
                  {checkingOut
                    ? 'Placing Order...'
                    : 'Place Order'}
                </Text>
              </Pressable>
            </>
          )}

          <Pressable
            style={styles.backButton}
            onPress={() => setShowCart(false)}
          >
            <Text style={styles.backText}>
              Continue Shopping
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>
              Welcome!
            </Text>

            <Text style={styles.welcomeText}>
              {auth.currentUser?.email}
            </Text>

            <Text style={styles.bannerTitle}>
              Clean Water for a Healthy Life 💧
            </Text>

            <Text style={styles.bannerText}>
              Find the right water purifier for your family.
            </Text>
          </View>

          {/* My Orders */}
          <View style={styles.service}>
            <Text style={styles.sectionTitle}>
              My Orders 📦
            </Text>

            {orders.length === 0 ? (
              <Text style={styles.empty}>
                No orders yet.
              </Text>
            ) : (
              orders.map((order) => (
                <View
                  key={order.id}
                  style={styles.productCard}
                >
                  <Text style={styles.productName}>
                    Order #{order.id}
                  </Text>

                  <Text style={styles.price}>
                    ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                  </Text>

                  <Text>
                    Status: {order.status || 'Pending'}
                  </Text>

                  <Text>
                    Payment: {order.paymentStatus || 'Pending'}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Products */}
          <Text style={styles.sectionTitle}>
            Our Products ({products.length})
          </Text>

          {products.length === 0 ? (
            <Text style={styles.empty}>
              No products found. Check Firebase products collection.
            </Text>
          ) : (
            products.map((product) => (
              <View
                style={styles.productCard}
                key={product.id}
              >
                <Text style={styles.productIcon}>🚰</Text>

                <Text style={styles.productName}>
                  {product.name}
                </Text>

                <Text style={styles.category}>
                  {product.category}
                </Text>

                <Text style={styles.description}>
                  {product.description}
                </Text>

                <Text style={styles.price}>
                  ₹{product.price.toLocaleString('en-IN')}
                </Text>

                <Text style={styles.stock}>
                  Available Stock: {product.stock}
                </Text>

                <Pressable
                  style={styles.addButton}
                  onPress={() => addToCart(product)}
                >
                  <Text style={styles.addButtonText}>
                    Add to Cart
                  </Text>
                </Pressable>
              </View>
            ))
          )}

          {/* Services */}
          <View style={styles.service}>
            <Text style={styles.sectionTitle}>
              Our Services
            </Text>

            <Pressable
              style={styles.serviceButton}
              onPress={() =>
                Alert.alert(
                  'Service Booking',
                  'Coming Soon!'
                )
              }
            >
              <Text style={styles.addButtonText}>
                Book a Service
              </Text>
            </Pressable>
          </View>
        </>
      )}

      <Pressable
        style={styles.logout}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8FF',
    padding: 18,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 35,
  },
  logo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0077B6',
  },
  tagline: {
    color: '#666',
    fontSize: 12,
  },
  cart: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
  },
  cartText: {
    fontSize: 16,
    color: '#023E8A',
    fontWeight: 'bold',
  },
  welcome: {
    backgroundColor: '#0077B6',
    padding: 22,
    borderRadius: 16,
    marginTop: 25,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  welcomeText: {
    color: '#FFFFFF',
    marginTop: 5,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 22,
  },
  bannerText: {
    color: '#FFFFFF',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#023E8A',
    marginTop: 25,
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },
  productIcon: {
    fontSize: 35,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#023E8A',
    marginTop: 8,
  },
  category: {
    color: '#0077B6',
    marginTop: 5,
  },
  description: {
    color: '#666',
    marginTop: 7,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0077B6',
    marginTop: 10,
  },
  stock: {
    color: '#555',
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#0077B6',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 13,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  empty: {
    color: '#666',
    marginTop: 15,
  },
  service: {
    marginBottom: 20,
  },
  serviceButton: {
    backgroundColor: '#023E8A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cartSection: {
    marginTop: 15,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 15,
  },
  cartItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingVertical: 14,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 18,
  },
  quantityButton: {
    backgroundColor: '#0077B6',
    width: 35,
    height: 35,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtotal: {
    color: '#555',
    marginTop: 8,
  },
  total: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#023E8A',
    marginTop: 20,
  },
  checkoutButton: {
    backgroundColor: '#0077B6',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  backButton: {
    padding: 13,
    alignItems: 'center',
    marginTop: 10,
  },
  backText: {
    color: '#0077B6',
    fontWeight: 'bold',
  },
  logout: {
    backgroundColor: '#D62828',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 35,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
