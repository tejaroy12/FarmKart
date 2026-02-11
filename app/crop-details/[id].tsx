import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useUser } from '../context/UserContext';

interface Crop {
  id: number;
  name: string;
  estimated_yield: string;
  estimated_price: number;
  crop_type_id: number;
  farmer_id: number;
  days_to_grow?: number;
}

interface Farmer {
  id: number;
  name: string;
  phone: string;
  location: string;
  crop_history: string;
  farmer_image: string | null;
}

export default function CropDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useUser();

  const [crop, setCrop] = useState<Crop | null>(null);
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [kg, setKg] = useState('');

  useEffect(() => {
    fetchDetails();
  }, []);

  const fetchDetails = async () => {
    try {
      const cropRes = await fetch('https://farmer-tau.vercel.app/crops');
      const crops = await cropRes.json();
      const found = crops.find((c: Crop) => c.id === Number(id));
      setCrop(found);

      if (found) {
        const farmerRes = await fetch('https://farmer-tau.vercel.app/farmer');
        const farmers = await farmerRes.json();
        const f = farmers.find((x: Farmer) => x.id === found.farmer_id);
        setFarmer(f);
      }
    } catch (e) {
      Alert.alert('Failed to load details');
    } finally {
      setLoading(false);
    }
  };

  const submitOrder = async () => {
    if (!name || !phone || !kg) {
      Alert.alert('Fill all fields');
      return;
    }

    const payload = {
      quantity: Number(kg),
      status: 'pending',
      crop_name: crop!.name,
      farmer_name: farmer!.name,
      farmer_phone: farmer!.phone,
      customer_name: name,
      customer_phone: phone,
    };

    console.log("POST:", payload);

    try {
      const res = await fetch(
        'https://farmer-tau.vercel.app/orders',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      console.log("RESPONSE:", data);

      if (res.ok) {
        Alert.alert('✅ Order placed');
        setShowModal(false);
        router.push('/dashboard');
      } else {
        Alert.alert('❌ Failed to submit');
      }
    } catch (e) {
      Alert.alert('Network error');
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  }

  if (!crop) {
    return <Text>Crop not found</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{crop.name}</Text>
      <Text>💰 Price: ₹{crop.estimated_price}/Kg</Text>
      <Text>📊 Yield: {crop.estimated_yield}</Text>
      <Text>⏳ Days to Grow: {crop.days_to_grow ?? 'N/A'} days</Text>

      {farmer && (
        <View style={styles.farmerBox}>
          {farmer.farmer_image && (
            <Image source={{ uri: farmer.farmer_image }} style={styles.img} />
          )}
          <Text>👨‍🌾 Farmer: {farmer.name}</Text>
          <Text>📞 Phone: {farmer.phone}</Text>
          <Text>📍 Location: {farmer.location}</Text>
          <Text>📜 History: {farmer.crop_history}</Text>
        </View>
      )}

      <Pressable style={styles.buyBtn} onPress={() => setShowModal(true)}>
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Buy Crop</Text>
      </Pressable>

      {/* BUY MODAL */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Enter Order Details</Text>

            <TextInput
              placeholder="Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />

            <TextInput
              placeholder="Phone"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
            />

            <TextInput
              placeholder="Quantity (kg)"
              value={kg}
              onChangeText={setKg}
              keyboardType="numeric"
              style={styles.input}
            />

            <Pressable style={styles.submitBtn} onPress={submitOrder}>
              <Text style={{ color: '#fff' }}>Proceed</Text>
            </Pressable>

            <Pressable onPress={() => setShowModal(false)}>
              <Text style={{ marginTop: 10 }}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  farmerBox: { marginTop: 20 },
  img: { width: 120, height: 120, borderRadius: 10, marginBottom: 10 },
  buyBtn: {
    backgroundColor: 'green',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  modalBg: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
  },
  modal: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },
  submitBtn: {
    backgroundColor: 'green',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
});
