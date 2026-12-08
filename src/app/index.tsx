
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';

import { useRouter } from 'expo-router';

export default function Index() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Text style={styles.logo}>AquaPure 💧</Text>

      <Text style={styles.tagline}>
        Pure Water. Healthy Life.
      </Text>

      <Text style={styles.title}>
        Welcome to AquaPure!
      </Text>

      <Text style={styles.description}>
        Discover clean and safe drinking water solutions
        for your home.
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>🚰</Text>
        <Text style={styles.cardTitle}>
          Your Water Purifier Store
        </Text>
        <Text style={styles.cardDescription}>
          Quality water purifiers for a healthy family.
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.push('/login')}
      >
        <Text style={styles.buttonText}>Login / Register</Text>
      </Pressable>

      <Text style={styles.footer}>AquaPure © 2026</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0077B6',
  },
  tagline: {
    color: '#555',
    marginTop: 5,
    marginBottom: 40,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#023E8A',
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    color: '#555',
    marginTop: 12,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
    marginVertical: 30,
    width: '100%',
    elevation: 3,
  },
  icon: {
    fontSize: 45,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#023E8A',
    marginTop: 12,
  },
  cardDescription: {
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#0077B6',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  footer: {
    color: '#0077B6',
    marginTop: 35,
  },
});
