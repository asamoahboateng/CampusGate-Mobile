import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { verifyCode } from '../api';
import { Button } from '../components';
import { ScannerStackParamList } from '../navigation/MainNavigator';

type TransitType = 'drop_off' | 'pick_up';

export const ScannerScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [transitType, setTransitType] = useState<TransitType>('drop_off');
  const [isPaused, setIsPaused] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<ScannerStackParamList>>();

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (isMounted && permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [isMounted, permission]);

  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    const { data } = result;
    if (scanned || isProcessing || isPaused) return;

    setScanned(true);
    setIsProcessing(true);

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const response = await verifyCode(data);

      if (response.success && response.data) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.navigate('ConfirmTransit', {
          accessCode: response.data.access_code,
          guardian: response.data.guardian,
          student: response.data.student,
          studentStatus: response.data.student_status,
          transitType,
        });
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Invalid Code', response.message || 'The scanned code is not valid.');
      }
    } catch (error: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to verify code. Please try again.'
      );
    } finally {
      setIsProcessing(false);
      setTimeout(() => setScanned(false), 2000);
    }
  };

  const handleViewRecords = () => {
    setIsPaused(true);
    // @ts-ignore - Navigate to Activity tab in parent navigator
    navigation.getParent()?.navigate('Activity');
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setIsPaused(false);
    });
    return unsubscribe;
  }, [navigation]);

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Camera access is required to scan QR codes.</Text>
        <Button title="Grant Permission" onPress={requestPermission} style={styles.permissionButton} />
      </View>
    );
  }

  const isDropOff = transitType === 'drop_off';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Mode Selector */}
      <View style={styles.header}>
        <Text style={styles.title}>Scan QR Code</Text>
        <View style={styles.modeSelector}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              isDropOff && styles.modeButtonActiveDropOff,
            ]}
            onPress={() => setTransitType('drop_off')}
          >
            <Text style={[styles.modeButtonText, isDropOff && styles.modeButtonTextActive]}>
              Drop Off
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modeButton,
              !isDropOff && styles.modeButtonActivePickUp,
            ]}
            onPress={() => setTransitType('pick_up')}
          >
            <Text style={[styles.modeButtonText, !isDropOff && styles.modeButtonTextActive]}>
              Pick Up
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Camera Scanner */}
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ['qr'] as const,
          }}
          onBarcodeScanned={scanned || isPaused ? undefined : handleBarCodeScanned}
        >
          <View style={styles.overlay}>
            <View style={styles.scanArea}>
              <View style={[styles.corner, isDropOff ? styles.cornerDropOff : styles.cornerPickUp]} />
              <View style={[styles.corner, styles.cornerTopRight, isDropOff ? styles.cornerDropOff : styles.cornerPickUp]} />
              <View style={[styles.corner, styles.cornerBottomLeft, isDropOff ? styles.cornerDropOff : styles.cornerPickUp]} />
              <View style={[styles.corner, styles.cornerBottomRight, isDropOff ? styles.cornerDropOff : styles.cornerPickUp]} />
            </View>
            <Text style={styles.scanHint}>Position QR code within the frame</Text>
          </View>
        </CameraView>

        {isProcessing && (
          <View style={styles.processingOverlay}>
            <Text style={styles.processingText}>Verifying...</Text>
          </View>
        )}
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.recordsButton}
          onPress={handleViewRecords}
        >
          <Text style={styles.recordsButtonText}>View Records</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.manualButton}
          onPress={() => navigation.navigate('ManualEntry', { transitType })}
        >
          <Text style={styles.manualButtonText}>Enter Code Manually</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1f2937',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 4,
  },
  modeButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  modeButtonActiveDropOff: {
    backgroundColor: '#22c55e',
  },
  modeButtonActivePickUp: {
    backgroundColor: '#3b82f6',
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 24,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 220,
    height: 220,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderWidth: 4,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    top: 0,
    left: 0,
  },
  cornerDropOff: {
    borderColor: '#22c55e',
  },
  cornerPickUp: {
    borderColor: '#3b82f6',
  },
  cornerTopRight: {
    right: 0,
    left: undefined,
    borderLeftWidth: 0,
    borderRightWidth: 4,
  },
  cornerBottomLeft: {
    bottom: 0,
    top: undefined,
    borderTopWidth: 0,
    borderBottomWidth: 4,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    top: undefined,
    left: undefined,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  scanHint: {
    color: '#fff',
    fontSize: 14,
    marginTop: 24,
    opacity: 0.8,
  },
  footer: {
    padding: 24,
    gap: 12,
  },
  recordsButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
  },
  recordsButtonText: {
    color: '#1f2937',
    fontSize: 16,
    fontWeight: '600',
  },
  manualButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    alignItems: 'center',
  },
  manualButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  message: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  permissionButton: {
    marginTop: 16,
    marginHorizontal: 24,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  processingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
});
