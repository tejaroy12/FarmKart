import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface Order {
  order_id: number;
  quantity: number;
  status: string;
  order_date: string;
  crop_name: string;
  farmer_name: string;
  customer_name: string;
}

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const res = await fetch('https://farmer-tau.vercel.app/orders');
      const data = await res.json();
      setOrders(data.reverse());
    } catch {
      console.log('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.order_id.toString()}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadOrders} />
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.crop_name}</Text>
          <Text>👨‍🌾 Farmer: {item.farmer_name}</Text>
          <Text>🧍 Customer: {item.customer_name}</Text>
          <Text>⚖️ Qty: {item.quantity} kg</Text>
          <Text>📅 {new Date(item.order_date).toLocaleDateString()}</Text>
          <Text style={styles.status}>{item.status.toUpperCase()}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 12,
    borderRadius: 10,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: 'bold' },
  status: {
    marginTop: 8,
    fontWeight: 'bold',
    color: 'green',
  },
});
