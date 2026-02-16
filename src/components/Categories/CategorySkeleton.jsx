import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../utils/constants';

function CategorySkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.iconContainer} />
      <View style={styles.namePlaceholder} />
      <View style={styles.countPlaceholder} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    minHeight: 140,
    justifyContent: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.gray[200],
    marginBottom: 12,
  },
  namePlaceholder: {
    width: 80,
    height: 14,
    backgroundColor: COLORS.gray[200],
    borderRadius: 4,
    marginBottom: 8,
  },
  countPlaceholder: {
    width: 50,
    height: 12,
    backgroundColor: COLORS.gray[200],
    borderRadius: 4,
  },
});

export default CategorySkeleton;

