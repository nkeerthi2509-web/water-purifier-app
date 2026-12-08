
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';

import {
  collection,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from 'firebase/firestore';

import { db } from '../lib/firebase';

type Order = {
  id: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  items: {
    productName: string;
    price: number;
    quantity: number;
  }[];
};

export default function AdminScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Order[];

        setOrders(orderList);
        setLoading(false);
      },
      (error) => {
        Alert.alert('Error', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const updateOrderStatus = async (
    orderId: string,
    status: string
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
      });

      Alert.alert('Success', 'Order status updated!');
    } catch (error: any) {
      Alert.alert('Update Error', error.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0077B6" />
        <Text>Loading Orders...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.logo}>AquaPure Admin 💧</Text>
      <Text style={styles.heading}>Order Management</Text>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Total Orders: {orders.length}
        </Text>
      </View>

      {orders.length === 0 ? (
        <Text style={styles.empty}>No orders found.</Text>
      ) : (
        orders.map((order) => (
          <View style={styles.card} key={order.id}>
            <Text style={styles.orderId}>
              Order ID: {order.id}
            </Text>

            <Text style={styles.detail}>
              Customer: {order.customerEmail || 'Unknown'}
            </Text>

            <Text style={styles.detail}>
              Total: ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
            </Text>

            <Text style={styles.detail}>
              Payment: {order.paymentStatus || 'Pending'}
            </Text>

            <Text style={styles.status}>
              Status: {order.status || 'Pending'}
            </Text>

            <Text style={styles.subheading}>Products</Text>

            {(order.items || []).map((item, index) => (
              <Text key={index} style={styles.detail}>
                • {item.productName} × {item.quantity}
              </Text>
            ))}

            <View style={styles.buttons}>
              <Pressable
                style={styles.confirmButton}
                onPress={() =>
                  updateOrderStatus(order.id, 'Confirmed')
                }
              >
                <Text style={styles.buttonText}>Confirm</Text>
              </Pressable>

              <Pressable
                style={styles.deliverButton}
                onPress={() =>
                  updateOrderStatus(order.id, 'Delivered')
                }
              >
                <Text style={styles.buttonText}>Delivered</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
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
  logo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0077B6',
    marginTop: 35,
  },
  heading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#023E8A',
    marginTop: 15,
  },
  summary: {
    backgroundColor: '#0077B6',
    padding: 18,
    borderRadius: 12,
    marginTop: 18,
  },
  summaryText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },
  empty: {
    marginTop: 25,
    color: '#666',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 13,
    marginTop: 18,
    elevation: 3,
  },
  orderId: {
    fontWeight: 'bold',
    color: '#023E8A',
    fontSize: 15,
    marginBottom: 10,
  },
  detail: {
    color: '#444',
    marginTop: 7,
  },
  status: {
    color: '#0077B6',
    fontWeight: 'bold',
    marginTop: 10,
  },
  subheading: {
    fontWeight: 'bold',
    marginTop: 15,
    color: '#023E8A',
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  confirmButton: {
    backgroundColor: '#0077B6',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  deliverButton: {
    backgroundColor: '#16803C',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
