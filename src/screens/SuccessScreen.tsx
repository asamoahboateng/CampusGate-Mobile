import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { Button } from '../components';

type RootStackParamList = {
  Scanner: undefined;
  Success: {
    transitType: 'drop_off' | 'pick_up';
    studentName: string;
  };
};

type SuccessRouteProp = RouteProp<RootStackParamList, 'Success'>;

export const SuccessScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<SuccessRouteProp>();

  const { transitType, studentName } = route.params;
  const isDropOff = transitType === 'drop_off';

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const timer = setTimeout(() => {
      navigation.navigate('Scanner');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[styles.container, isDropOff ? styles.dropOffBg : styles.pickUpBg]}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{isDropOff ? '📥' : '📤'}</Text>
      </View>

      <Text style={styles.title}>{isDropOff ? 'Drop Off' : 'Pick Up'} Complete!</Text>

      <Text style={styles.studentName}>{studentName}</Text>

      <Text style={styles.message}>
        {isDropOff
          ? 'Student has been checked in successfully.'
          : 'Student has been checked out successfully.'}
      </Text>

      <Button
        title="Scan Another"
        onPress={() => navigation.navigate('Scanner')}
        variant="outline"
        style={styles.button}
        textStyle={styles.buttonText}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dropOffBg: {
    backgroundColor: '#16a34a',
  },
  pickUpBg: {
    backgroundColor: '#2563eb',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  studentName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 32,
  },
  button: {
    borderColor: '#fff',
    paddingHorizontal: 32,
  },
  buttonText: {
    color: '#fff',
  },
});
