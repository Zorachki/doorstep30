import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SignalStrengthIndicator = ({ strength, showText = true }) => {
  const getSignalColor = (strength) => {
    if (strength >= 4) return '#4CAF50'; // Green
    if (strength >= 3) return '#8BC34A'; // Light green
    if (strength >= 2) return '#FFC107'; // Yellow
    if (strength >= 1) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getDistanceText = (strength) => {
    if (strength >= 5) return '≤ 30м';
    if (strength >= 4) return '30-50м';
    if (strength >= 3) return '50-100м';
    if (strength >= 2) return '100-200м';
    if (strength >= 1) return '200-500м';
    return '> 500м';
  };

  const renderSignalBars = () => {
    const bars = [];
    for (let i = 1; i <= 5; i++) {
      bars.push(
        <View
          key={i}
          style={[
            styles.bar,
            {
              height: i * 4,
              backgroundColor: i <= strength ? getSignalColor(strength) : '#E0E0E0',
            }
          ]}
        />
      );
    }
    return bars;
  };

  return (
    <View style={styles.container}>
      <View style={styles.signalBars}>
        {renderSignalBars()}
      </View>
      {showText && (
        <Text style={[styles.distanceText, { color: getSignalColor(strength) }]}>
          {getDistanceText(strength)}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginRight: 8,
  },
  bar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 1.5,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SignalStrengthIndicator;
