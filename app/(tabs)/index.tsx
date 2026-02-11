import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSearch } from '../context/SearchContext';
import { useUser } from '../context/UserContext';

interface Crop {
  id: number;
  name: string;
  estimated_yield: string;
  estimated_price: number;
  crop_type_id: number;
  farmer_id: number;
}

interface Farmer {
  id: number;
  name: string;
  phone: string;
  location: string;
  crop_history: string;
  farmer_image: string | null;
}

interface FarmerInfo {
  farmer_image: string | null | undefined;
  farmer_name: string | undefined;
  crop_history: string | undefined;
}

export default function HomeScreen() {
  const { user, updateUser } = useUser();
  const { searchQuery } = useSearch();
  const [cropTypes, setCropTypes] = useState([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [selectedCropTypeId, setSelectedCropTypeId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [refreshing, setRefreshing] = useState(false);
  const headerGapAnimation = useState(new Animated.Value(0))[0];

  const router = useRouter();

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [typesRes, cropsRes, farmersRes] = await Promise.all([
        fetch('https://farmer-tau.vercel.app/crop-types'),
        fetch('https://farmer-tau.vercel.app/crops'),
        fetch('https://farmer-tau.vercel.app/farmer'),
      ]);
      const typesData = await typesRes.json();
      const cropsData = await cropsRes.json();
      const farmersData = await farmersRes.json();

      setCropTypes(typesData);
      setCrops(cropsData);
      setFarmers(farmersData);
    } catch (error) {
      console.error('Failed to fetch:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.phone) {
      fetchInitialData();
      Animated.timing(headerGapAnimation, {
        toValue: 1,
        duration: 500,
        easing: Easing.easeInOut,
        useNativeDriver: false,
      }).start();
    }

    const intervalId = setInterval(() => {
      router.replace('/');
    }, 600000); // 10 minutes

    return () => {
      clearInterval(intervalId);
      Animated.timing(headerGapAnimation).stop();
    };
  }, [user, router, fetchInitialData, headerGapAnimation]);

  const handleLogin = useCallback(() => {
    if (name && phone.length === 10 && gender) {
      updateUser({ name, phone, gender });
      Animated.timing(headerGapAnimation, {
        toValue: 1,
        duration: 500,
        easing: Easing.easeInOut,
        useNativeDriver: false,
      }).start();
    } else {
      Alert.alert('Please fill all fields correctly!');
    }
  }, [name, phone, gender, updateUser, headerGapAnimation]);

  const filteredCrops = crops.filter((crop) => {
    const typeFilter = selectedCropTypeId ? crop.crop_type_id === selectedCropTypeId : true;
    const searchFilter = searchQuery
      ? crop.name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return typeFilter && searchFilter;
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchInitialData().finally(() => setRefreshing(false));
  }, [fetchInitialData]);

  const getFarmerInfo = (farmerId: number | undefined): FarmerInfo => {
    if (!farmerId) {
      return { farmer_image: null, farmer_name: undefined, crop_history: undefined };
    }
    const farmer = farmers.find((f) => f.id === farmerId);
    return {
      farmer_image: farmer?.farmer_image,
      farmer_name: farmer?.name,
      crop_history: farmer?.crop_history,
    };
  };

  if (!user?.phone) {
    return (
      <KeyboardAvoidingView
        style={styles.loginContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.loginHeading}>Welcome to FARMKART</Text>
        <Text style={styles.subheading}>Buy Directly From Farmers</Text>
        <Text style={styles.label}>Name:</Text>
        <TextInput
          placeholder="Your Name"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <Text style={styles.label}>Mobile Number:</Text>
        <TextInput
          placeholder="Phone Number"
          value={phone}
          keyboardType="number-pad"
          maxLength={10}
          onChangeText={setPhone}
          style={styles.input}
        />

        <Text style={styles.label}>Gender</Text>
        <View style={styles.radioGroup}>
          <Pressable style={styles.radioItem} onPress={() => setGender('Male')}>
            <View style={styles.radioCircle}>
              {gender === 'Male' && <View style={styles.radioChecked} />}
            </View>
            <Text style={styles.radioLabel}>Male</Text>
          </Pressable>
          <Pressable style={styles.radioItem} onPress={() => setGender('Female')}>
            <View style={styles.radioCircle}>
              {gender === 'Female' && <View style={styles.radioChecked} />}
            </View>
            <Text style={styles.radioLabel}>Female</Text>
          </Pressable>
        </View>

        <Pressable style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </Pressable>
      </KeyboardAvoidingView>
    );
  }

  const headerGapHeight = headerGapAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [50, 0],
  });

  return (
    <View style={{ flex: 1 }}>
      <Animated.View
        style={{
          height: headerGapHeight,
          backgroundColor: 'lightgreen',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
        }}
      />
      <FlatList
        style={styles.container}
        ListHeaderComponent={
          <>
            <Text style={styles.subHeading}>Categories</Text>
            <FlatList
              horizontal
              data={cropTypes}
              keyExtractor={(item) => item.id.toString()}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => (
                <Pressable
                  style={[
                    styles.categoryPill,
                    selectedCropTypeId === item.id && styles.categorySelected,
                  ]}
                  onPress={() =>
                    setSelectedCropTypeId(item.id === selectedCropTypeId ? null : item.id)
                  }
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCropTypeId === item.id && { color: '#fff' },
                    ]}
                  >
                    {item.name}
                  </Text>
                </Pressable>
              )}
            />
            <Text style={styles.subHeading}>🌱 Buy crops from farmers</Text>
            {loading ? (
              <ActivityIndicator size="large" color="green" />
            ) : filteredCrops.length === 0 ? (
              <Text>No crops found based on your selection and search.</Text>
            ) : null}
          </>
        }
        data={filteredCrops}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const { farmer_image, farmer_name, crop_history } = getFarmerInfo(item.farmer_id);
          const cropHistoryLines = crop_history?.split('\n');

          return (
            <View style={styles.cropListItem}>
              <View style={styles.cropItemLeft}>
                <Pressable onPress={() => router.push(`/crop-details/${item.id}`)
}>
                  <Text style={styles.cropTitle}>🌾 {item.name}</Text>
                  <Text style={styles.cropInfoText}>📊 Yield: {item.estimated_yield}</Text>
                  <Text style={styles.cropInfoText}>💰 Price: ₹{item.estimated_price}/Kg</Text>
                  {cropHistoryLines?.[0] && (
                    <Text
                      style={styles.farmerHistoryText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      📜 Farmer History: {cropHistoryLines[0]}
                    </Text>
                  )}
                  <Text style={styles.buyButtonText}>🛒 Buy Now</Text>
                </Pressable>
              </View>
              <View style={styles.farmerContainer}>
                {farmer_image ? (
                  <Image source={{ uri: farmer_image }} style={styles.farmerImage} />
                ) : (
                  <View style={[styles.farmerImage, { backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center' }]}>
                    <Text>No Image</Text>
                  </View>
                )}
                {farmer_name && <Text style={styles.farmerName}>{farmer_name} 👑</Text>}
              </View>
            </View>
          );
        }}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 16, backgroundColor: '#f4f4f4' },
  subHeading: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  categoryList: { paddingHorizontal: 4, marginBottom: 16 },
  categoryPill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 50,
    backgroundColor: '#e0f2f1',
    marginRight: 10,
    elevation: 2,
  },
  categorySelected: { backgroundColor: '#00796b' },
  categoryText: { fontSize: 14, fontWeight: 'bold', color: '#00796b' },
  cropListItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
  },
  cropItemLeft: { flex: 1, marginRight: 12 },
  cropTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 6, color: '#212121' },
  cropInfoText: { fontSize: 14, color: '#555', marginBottom: 4 },
  farmerHistoryText: { fontSize: 14, color: '#777', marginTop: 4 },
  buyButtonText: {
    backgroundColor: '#4caf50',
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 5,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  farmerContainer: { alignItems: 'center' },
  farmerImage: { width: 100, height: 100, borderRadius: 10 },
  farmerName: { fontSize: 14, fontWeight: 'bold', color: '#333', marginTop: 6 },
  loginContainer: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f8f8f8' },
  loginHeading: { fontSize: 32, fontWeight: 'bold', marginBottom: 20, color: '#388e3c', textAlign: 'center' },
  subheading: { fontSize: 18, color: 'gray', marginBottom: 28, textAlign: 'center' },
  input: { borderColor: '#ccc', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12, backgroundColor: '#fff' },
  label: { fontSize: 16, marginBottom: 8, color: '#333' },
  radioGroup: { flexDirection: 'row', marginBottom: 16 },
  radioItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#388e3c',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  radioChecked: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#388e3c' },
  radioLabel: { fontSize: 16, color: '#333' },
  loginButton: {
    backgroundColor: '#388e3c',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: { fontSize: 18, color: '#fff', fontWeight: 'bold' },
});
