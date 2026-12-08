
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { useRouter } from 'expo-router';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export default function LoginScreen() {
  const router = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Details', 'Please enter email and password.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      router.replace('/home');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing Details', 'Please fill all the fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must have at least 6 characters.');
      return;
    }

    try {
      setLoading(true);

      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await setDoc(doc(db, 'users', result.user.uid), {
        name: name.trim(),
        email: email.trim(),
        role: 'customer',
        createdAt: serverTimestamp(),
      });

      router.replace('/');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Enter Email', 'Please enter your email address first.');
      return;
    }

    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert('Success', 'Password reset link sent to your email.');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.logo}>AquaPure 💧</Text>
        <Text style={styles.tagline}>Pure Water. Healthy Life.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>
          {isRegister ? 'Create Account' : 'Welcome Back!'}
        </Text>

        <Text style={styles.subtitle}>
          {isRegister
            ? 'Register to start shopping'
            : 'Login to your AquaPure account'}
        </Text>

        {isRegister && (
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {!isRegister && (
          <Pressable onPress={handleForgotPassword}>
            <Text style={styles.forgot}>Forgot Password?</Text>
          </Pressable>
        )}

        <Pressable
          style={styles.button}
          onPress={isRegister ? handleRegister : handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {isRegister ? 'Create Account' : 'Login'}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => setIsRegister(!isRegister)}
          style={styles.switchButton}
        >
          <Text style={styles.switchText}>
            {isRegister
              ? 'Already have an account? Login'
              : "Don't have an account? Register"}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>AquaPure © 2026</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: '#F0F8FF',
    padding: 22,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0077B6',
  },
  tagline: {
    color: '#666666',
    marginTop: 6,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 23,
    borderRadius: 18,
    elevation: 4,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#023E8A',
    textAlign: 'center',
  },
  subtitle: {
    color: '#666666',
    textAlign: 'center',
    marginTop: 9,
    marginBottom: 22,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D0DDE8',
    borderRadius: 10,
    padding: 14,
    marginBottom: 15,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
  },
  forgot: {
    textAlign: 'right',
    color: '#0077B6',
    marginBottom: 20,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#0077B6',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 22,
    alignItems: 'center',
  },
  switchText: {
    color: '#0077B6',
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    color: '#0077B6',
    marginTop: 25,
  },
});
