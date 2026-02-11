import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from 'react-native';
import { useUser } from '../context/UserContext';

const Profile = () => {
  const { user, updateUser, logout } = useUser();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [newPhone, setNewPhone] = useState(user?.phone || '');
  const [profileImage, setProfileImage] = useState<string | null>(null);

  useEffect(() => {
    const loadProfileImage = async () => {
      const savedImage = await AsyncStorage.getItem('profileImage');
      if (savedImage) {
        setProfileImage(savedImage);
      }
    };

    loadProfileImage();

    if (user) setNewPhone(user.phone || '');
  }, [user]);

  const handleSavePhone = () => {
    if (newPhone.length !== 10) {
      Alert.alert('Invalid phone number', 'Phone number must be 10 digits.');
      return;
    }
    updateUser({ ...user, phone: newPhone });
    setIsEditing(false);
    Alert.alert('✅ Success', 'Phone number updated.');
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      aspect: [1, 1],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      setProfileImage(imageUri);
      await AsyncStorage.setItem('profileImage', imageUri);  // Save image URI in AsyncStorage
    }
  };

  if (!user) return <View style={styles.center}><Text>Loading...</Text></View>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Profile</Text>
      <TouchableOpacity onPress={pickImage} style={styles.imageWrapper}>
        <Image
          source={profileImage ? { uri: profileImage } : require('../../assets/images/icon.png')}
          style={styles.image}
        />
        <View style={styles.cameraIcon}>
          <Ionicons name="camera" size={20} color="#fff" />
        </View>
      </TouchableOpacity>

      

      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{user.name}</Text>

        <Text style={styles.label}>Gender</Text>
        <Text style={styles.value}>{user.gender}</Text>

        <Text style={styles.label}>Phone</Text>
        {isEditing ? (
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={newPhone}
              onChangeText={setNewPhone}
              keyboardType="numeric"
              maxLength={10}
              placeholder="Enter new phone number"
            />
            <TouchableOpacity onPress={handleSavePhone} style={styles.saveBtn}>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.btnLabel}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setIsEditing(false); setNewPhone(user.phone); }} style={styles.cancelBtn}>
              <Ionicons name="close-circle" size={20} color="#fff" />
              <Text style={styles.btnLabel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.phoneRow}>
            <Text style={styles.value}>{user.phone}</Text>
            <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editBtn}>
              <Ionicons name="create-outline" size={18} color="#fff" />
              <Text style={styles.btnLabel}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/dashboard')}>
        <Ionicons name="cube" size={20} color="#fff" style={styles.icon} />
        <Text style={styles.btnText}>My Orders</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/contact')}>
        <Ionicons name="call" size={20} color="#fff" style={styles.icon} />
        <Text style={styles.btnText}>Help / Contact</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out" size={20} color="#fff" style={styles.icon} />
        <Text style={styles.btnText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 50, backgroundColor: '#f5f5f5', flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageWrapper: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 20,
  },
  image: {
    width: 110,
    height: 110,
    borderRadius: 60,
    borderColor: '#6c63ff',
    borderWidth: 2,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#6c63ff',
    borderRadius: 15,
    padding: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, marginBottom: 20, elevation: 3 },
  label: { fontSize: 14, color: '#888', marginTop: 10 },
  value: { fontSize: 18, fontWeight: '600', marginBottom: 5, color: '#333' },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, justifyContent: 'space-between' },
  input: {
    flex: 1,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
    fontSize: 16,
    marginRight: 8,
  },
  saveBtn: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginRight: 6,
  },
  cancelBtn: {
    flexDirection: 'row',
    backgroundColor: '#dc3545',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  editBtn: {
    flexDirection: 'row',
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  btnLabel: { color: '#fff', fontWeight: '600', marginLeft: 5, fontSize: 14 },
  actionBtn: {
    flexDirection: 'row',
    backgroundColor: '#6c63ff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    flexDirection: 'row',
    backgroundColor: '#f44336',
    padding: 14,
    borderRadius: 10,
    marginBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  icon: { marginRight: 10 },
});

export default Profile;
