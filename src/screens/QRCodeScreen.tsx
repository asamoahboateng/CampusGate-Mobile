import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import ViewShot from 'react-native-view-shot';
import { Button, Card } from '../components';
import { AccessCodeData } from '../types';

type QRCodeRouteParams = {
  QRCode: {
    accessCode: AccessCodeData;
  };
};

export const QRCodeScreen: React.FC = () => {
  const route = useRoute<RouteProp<QRCodeRouteParams, 'QRCode'>>();
  const navigation = useNavigation();
  const { accessCode } = route.params;
  const qrRef = useRef<any>(null);
  const cardRef = useRef<ViewShot>(null);

  const handleShareCard = async () => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Error', 'Sharing is not available on this device');
        return;
      }

      const uri = await (cardRef.current as any)?.capture?.();
      if (!uri) {
        Alert.alert('Error', 'Failed to capture QR card');
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share QR Code',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share QR card');
    }
  };

  const handlePrint = async () => {
    if (!qrRef.current) return;

    try {
      qrRef.current.toDataURL(async (dataURL: string) => {
        const html = generatePrintHTML(accessCode, dataURL);
        await Print.printAsync({ html });
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to print QR code');
    }
  };

  const generatePrintHTML = (code: AccessCodeData, qrDataURL: string) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              padding: 40px;
              text-align: center;
            }
            .container {
              max-width: 350px;
              margin: 0 auto;
              border: 2px solid #e5e7eb;
              border-radius: 16px;
              padding: 32px;
            }
            .title {
              font-size: 24px;
              font-weight: bold;
              color: #1f2937;
              margin-bottom: 24px;
            }
            .qr-container {
              display: flex;
              justify-content: center;
              margin-bottom: 24px;
            }
            .qr-image {
              width: 200px;
              height: 200px;
            }
            .code {
              font-size: 28px;
              font-weight: bold;
              font-family: monospace;
              color: #2563eb;
              letter-spacing: 3px;
              padding: 16px;
              background: #eff6ff;
              border-radius: 8px;
            }
            .guardian {
              margin-top: 16px;
              font-size: 16px;
              font-weight: 500;
              color: #6b7280;
            }
            .footer {
              margin-top: 24px;
              font-size: 12px;
              color: #9ca3af;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="title">CampusGate</div>
            <div class="qr-container">
              <img src="data:image/png;base64,${qrDataURL}" class="qr-image" />
            </div>
            <div class="code">${code.code}</div>
            ${code.guardian?.full_name ? `<div class="guardian">${code.guardian.full_name}</div>` : ''}
            <div class="footer">Scan this code at school for drop-off or pickup</div>
          </div>
        </body>
      </html>
    `;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ViewShot
        ref={cardRef}
        options={{ format: 'png', quality: 1, result: 'tmpfile' }}
      >
        <Card style={styles.card}>
          <Text style={styles.title}>CampusGate</Text>

          <View style={styles.qrContainer}>
            <QRCode
              value={accessCode.code}
              size={220}
              backgroundColor="white"
              color="#1f2937"
              getRef={(ref) => (qrRef.current = ref)}
            />
          </View>

          <View style={styles.codeContainer}>
            <Text style={styles.code}>{accessCode.code}</Text>
          </View>

          {accessCode.guardian?.full_name && (
            <Text style={styles.guardianName}>{accessCode.guardian.full_name}</Text>
          )}

          <Text style={styles.hint}>Scan this code at school for drop-off or pickup</Text>
        </Card>
      </ViewShot>

      <View style={styles.actions}>
        <Button
          title="Share as Card"
          onPress={handleShareCard}
          size="large"
          style={styles.button}
        />
        <Button
          title="Print QR Code"
          onPress={handlePrint}
          variant="outline"
          size="large"
          style={styles.button}
        />
        <Button
          title="Back"
          onPress={() => navigation.goBack()}
          variant="outline"
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 24,
  },
  qrContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  codeContainer: {
    backgroundColor: '#eff6ff',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    marginBottom: 16,
  },
  code: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563eb',
    letterSpacing: 3,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  guardianName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  actions: {
    marginTop: 24,
  },
  button: {
    marginBottom: 12,
  },
});
