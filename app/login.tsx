import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    View,
} from 'react-native';
import {
    Button,
    Card,
    IconButton,
    RadioButton,
    Text,
    TextInput,
    Title,
} from 'react-native-paper';
import { useUser } from './context/UserContext';

export default function LoginScreen() {
  const router = useRouter();
  const { updateUser } = useUser();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');

  const handleLogin = () => {
    if (name && phone) {
      updateUser({ name, phone, gender });
      router.replace('/(tabs)/dashboard');
    } else {
      alert('Please fill in all fields');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Card style={styles.card}>
        <IconButton
          icon="close"
          size={24}
          style={styles.closeButton}
          onPress={() => router.replace('/')}
        />
        <Card.Content>
          <Title style={styles.logo}>🌾 FARMKART</Title>
          <Text style={styles.subtitle}>Welcome to Chintakayamanda 🌾</Text>

          <TextInput
            label="Your Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            mode="outlined"
            style={styles.input}
          />

          <Text style={styles.genderLabel}>Gender</Text>
          <RadioButton.Group onValueChange={setGender} value={gender}>
            <View style={styles.radioRow}>
              <View style={styles.radioItem}>
                <RadioButton value="Male" />
                <Text>Male</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value="Female" />
                <Text>Female</Text>
              </View>
            </View>
          </RadioButton.Group>

          <Button mode="contained" onPress={handleLogin} style={styles.button}>
            Login
          </Button>
        </Card.Content>
      </Card>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6f2ff',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    zIndex: 1,
  },
  logo: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 16,
    color: '#555',
  },
  input: {
    marginBottom: 16,
  },
  genderLabel: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  radioRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  button: {
    marginTop: 12,
    paddingVertical: 6,
  },
});
