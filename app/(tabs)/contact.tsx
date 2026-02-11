import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Linking,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const Contact = () => {
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleSubmit = () => {
    if (!message.trim()) {
      Alert.alert('Please enter your message');
      return;
    }

    const contactMessage = `Message: ${message}`;
    const phoneNumber = '8179597508';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(contactMessage)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const handleCall = () => {
    Linking.openURL('tel:+918179597508').catch(() => {
      Alert.alert('Error', 'Unable to make a call.');
    });
  };

  const handleBack = () => {
    router.push('/');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📞 Contact Us</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Your Message</Text>
        <TextInput
          style={styles.input}
          placeholder="Type your message here..."
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Ionicons name="logo-whatsapp" size={22} color="white" />
          <Text style={styles.buttonText}>Send via WhatsApp</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contactSection}>
        <Text style={styles.orText}>──────── OR ────────</Text>
        <TouchableOpacity onPress={handleCall} style={styles.callLink}>
          <Ionicons name="call" size={20} color="#2e7d32" />
          <Text style={styles.callText}>Call Us Now</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <Ionicons name="arrow-back" size={20} color="#2e7d32" />
        <Text style={styles.backText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5fdf7',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#444',
    marginBottom: 6,
    fontWeight: '500',
  },
  input: {
    height: 120,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    textAlignVertical: 'top',
    paddingHorizontal: 10,
    paddingTop: 10,
    fontSize: 16,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#25D366',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  contactSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  orText: {
    color: '#888',
    marginVertical: 10,
    fontWeight: '500',
  },
  callLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  callText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#2e7d32',
    fontWeight: '500',
  },
  backButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 9,
  },
  backText: {
    fontSize: 16,
    color: '#2e7d32',
    marginLeft: 8,
  },
});

export default Contact;
