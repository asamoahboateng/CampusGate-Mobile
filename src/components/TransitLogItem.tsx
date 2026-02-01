import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TransitLog } from '../types';
import { Avatar } from './Avatar';
import { Card } from './Card';

interface TransitLogItemProps {
  log: TransitLog;
}

export const TransitLogItem: React.FC<TransitLogItemProps> = ({ log }) => {
  const isDropOff = log.transit_type === 'drop_off';
  const time = new Date(log.recorded_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card style={styles.card}>
      <View style={styles.container}>
        <Avatar imageUrl={log.student.photo_url} name={log.student.full_name} size={50} />

        <View style={styles.content}>
          <Text style={styles.studentName}>{log.student.full_name}</Text>
          <Text style={styles.details}>
            {log.student.grade}
            {log.student.classroom ? ` - ${log.student.classroom}` : ''}
          </Text>
          {log.guardian && (
            <Text style={styles.guardian}>by {log.guardian.full_name}</Text>
          )}
        </View>

        <View style={styles.rightSection}>
          <View style={[styles.badge, isDropOff ? styles.dropOffBadge : styles.pickUpBadge]}>
            <Text style={styles.badgeText}>{isDropOff ? 'Drop Off' : 'Pick Up'}</Text>
          </View>
          <Text style={styles.time}>{time}</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  details: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  guardian: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dropOffBadge: {
    backgroundColor: '#dcfce7',
  },
  pickUpBadge: {
    backgroundColor: '#dbeafe',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  time: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
});
