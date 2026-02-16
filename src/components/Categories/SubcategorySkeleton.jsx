import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../utils/constants';

function CategorySkeleton() {
  return (
      <View style={styles.container}>
        {/* Main skeleton card */}
        <View style={styles.card}>
          <View style={styles.iconContainer} />
          <View style={styles.namePlaceholder} />
          <View style={styles.countPlaceholder} />
        </View>

        {/* Additional skeleton items for list view */}
        <View style={styles.listContainer}>
          {[...Array(3)].map((_, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.listIconPlaceholder} />
                <View style={styles.listTextPlaceholder} />
                <View style={styles.listDivider} />
              </View>
          ))}
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    marginBottom: 16,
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
  listContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  listItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  listIconPlaceholder: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.gray[200],
    marginBottom: 8,
  },
  listTextPlaceholder: {
    width: '70%',
    height: 14,
    backgroundColor: COLORS.gray[200],
    borderRadius: 4,
    marginBottom: 12,
  },
  listDivider: {
    height: 1,
    backgroundColor: COLORS.gray[100],
    marginTop: 8,
  },
});

export default CategorySkeleton;