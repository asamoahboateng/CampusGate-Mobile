import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { registerSchool } from '../api';
import { useAuthStore } from '../store';
import { Button, Input, Card } from '../components';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { setAuth } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  // School info
  const [schoolName, setSchoolName] = useState('');
  const [schoolCode, setSchoolCode] = useState('');
  const [timezone, setTimezone] = useState('America/New_York');

  // Admin info
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPhone, setAdminPhone] = useState('');

  const validateStep1 = () => {
    if (!schoolName.trim()) {
      Alert.alert('Error', 'Please enter school name');
      return false;
    }
    if (!schoolCode.trim()) {
      Alert.alert('Error', 'Please enter school code');
      return false;
    }
    if (schoolCode.length < 3) {
      Alert.alert('Error', 'School code must be at least 3 characters');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!adminName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!adminEmail.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return false;
    }
    if (!adminPassword.trim()) {
      Alert.alert('Error', 'Please enter a password');
      return false;
    }
    if (adminPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleRegister = async () => {
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      const result = await registerSchool({
        school_name: schoolName.trim(),
        school_code: schoolCode.trim().toUpperCase(),
        timezone,
        admin_name: adminName.trim(),
        admin_email: adminEmail.trim().toLowerCase(),
        admin_password: adminPassword,
        admin_phone: adminPhone.trim() || undefined,
      });

      setAuth(result.user, result.school);
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error.response?.data?.message || error.message || 'Please try again'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            {step === 1 ? 'Step 1: School Information' : 'Step 2: Admin Account'}
          </Text>
          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
            <View style={styles.stepLine} />
            <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
          </View>
        </View>

        {step === 1 ? (
          <Card style={styles.card}>
            <Input
              label="School Name"
              value={schoolName}
              onChangeText={setSchoolName}
              placeholder="Enter school name"
              autoCapitalize="words"
            />

            <Input
              label="School Code"
              value={schoolCode}
              onChangeText={(text) => setSchoolCode(text.toUpperCase())}
              placeholder="e.g., ACAD001"
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <Text style={styles.hint}>
              This code will be used by staff to log in
            </Text>

            <Text style={styles.label}>Timezone</Text>
            <View style={styles.timezoneContainer}>
              {TIMEZONES.map((tz) => (
                <Button
                  key={tz}
                  title={tz.split('/')[1].replace('_', ' ')}
                  onPress={() => setTimezone(tz)}
                  variant={timezone === tz ? 'primary' : 'outline'}
                  size="small"
                  style={styles.timezoneButton}
                />
              ))}
            </View>

            <Button
              title="Next"
              onPress={handleNext}
              size="large"
              style={styles.button}
            />
          </Card>
        ) : (
          <Card style={styles.card}>
            <Input
              label="Your Name"
              value={adminName}
              onChangeText={setAdminName}
              placeholder="Enter your full name"
              autoCapitalize="words"
            />

            <Input
              label="Email"
              value={adminEmail}
              onChangeText={setAdminEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              label="Password"
              value={adminPassword}
              onChangeText={setAdminPassword}
              placeholder="Create a password"
              secureTextEntry
            />
            <Text style={styles.hint}>
              Must be at least 8 characters
            </Text>

            <Input
              label="Phone (Optional)"
              value={adminPhone}
              onChangeText={setAdminPhone}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />

            <View style={styles.buttonRow}>
              <Button
                title="Back"
                onPress={() => setStep(1)}
                variant="outline"
                size="large"
                style={styles.backButton}
              />
              <Button
                title="Create Account"
                onPress={handleRegister}
                loading={isLoading}
                size="large"
                style={styles.submitButton}
              />
            </View>
          </Card>
        )}

        <Button
          title="Already have an account? Login"
          onPress={() => navigation.navigate('Login')}
          variant="outline"
          style={styles.loginButton}
        />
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
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 16,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#d1d5db',
  },
  stepDotActive: {
    backgroundColor: '#2563eb',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#d1d5db',
    marginHorizontal: 8,
  },
  card: {
    padding: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: -8,
    marginBottom: 16,
  },
  timezoneContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  timezoneButton: {
    marginBottom: 4,
  },
  button: {
    marginTop: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  backButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
  loginButton: {
    marginTop: 24,
  },
});
