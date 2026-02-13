import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthStore } from '../store';
import { Button, Input, Card } from '../components';
import { lookupSchool } from '../api/auth';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [schoolCode, setSchoolCode] = useState('');
  const [schoolName, setSchoolName] = useState<string | null>(null);
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();

  // Lookup school when code changes
  useEffect(() => {
    const lookupTimer = setTimeout(async () => {
      if (schoolCode.trim().length >= 3) {
        setIsLookingUp(true);
        const school = await lookupSchool(schoolCode.trim().toUpperCase());
        if (school) {
          setSchoolName(school.name);
          setSchoolLogo(school.logo_url);
        } else {
          setSchoolName(null);
          setSchoolLogo(null);
        }
        setIsLookingUp(false);
      } else {
        setSchoolName(null);
        setSchoolLogo(null);
      }
    }, 500);

    return () => clearTimeout(lookupTimer);
  }, [schoolCode]);

  const handleLogin = async () => {
    if (!schoolCode.trim()) {
      Alert.alert('Error', 'Please enter your school code');
      return;
    }
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      await login(schoolCode.trim().toUpperCase(), email.trim(), password);
    } catch (err) {
      // Error is handled by store
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          {schoolLogo ? (
            <Image
              source={{ uri: schoolLogo }}
              style={styles.logo}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.title}>CampusGate</Text>
          )}
          <Text style={styles.subtitle}>
            {schoolName || 'Student Transit System'}
          </Text>
        </View>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Input
            label="School Code"
            value={schoolCode}
            onChangeText={(text) => {
              setSchoolCode(text.toUpperCase());
              clearError();
            }}
            placeholder="e.g., LINCOLN-HS"
            autoCapitalize="characters"
            autoCorrect={false}
          />

          {isLookingUp && (
            <Text style={styles.lookingUpText}>Looking up school...</Text>
          )}

          {schoolName && !isLookingUp && (
            <View style={styles.schoolFoundContainer}>
              <Text style={styles.schoolFoundText}>{schoolName}</Text>
            </View>
          )}

          <Input
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              clearError();
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              clearError();
            }}
            placeholder="Enter your password"
            secureTextEntry
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
            size="large"
            style={styles.button}
          />

          <Button
            title="Create School Account"
            onPress={() => navigation.navigate('Register')}
            variant="outline"
            style={styles.registerButton}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  card: {
    padding: 24,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
  lookingUpText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: -8,
    marginBottom: 8,
  },
  schoolFoundContainer: {
    backgroundColor: '#ecfdf5',
    padding: 8,
    borderRadius: 6,
    marginTop: -8,
    marginBottom: 8,
  },
  schoolFoundText: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '500',
  },
  button: {
    marginTop: 8,
  },
  registerButton: {
    marginTop: 16,
  },
});
