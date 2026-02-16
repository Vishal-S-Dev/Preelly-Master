import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image, Dimensions} from 'react-native';
import { COLORS } from '../../utils/constants';
const numColumns = 3;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_MARGIN = 8; // margin between cards
const CARD_WIDTH = (SCREEN_WIDTH - 16 * 2 - CARD_MARGIN * (numColumns - 1)) / numColumns; // container padding 16

function CategoryCard({ category, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {category.icon ? (
          <Image
            source={{ uri: category.icon }}
            style={styles.icon}
            contentFit="contain"
          />
        ) : (
          <Text style={styles.emoji}>{category.emoji || '📦'}</Text>
        )}
      </View>
      <Text style={styles.name}>{category.name}</Text>
      {/*<Text style={styles.count}>
        {category.count !== undefined && category.count !== null
          ? `${category.count} ${category.count === 1 ? 'ad' : 'ads'}`
          : '0 ads'}
      </Text>*/}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    minHeight: 'auto',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  icon: {
    width: 32,
    height: 32,
  },
  emoji: {
    fontSize: 32,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray[900],
    textAlign: 'center',
    marginBottom: 4,
  },
  count: {
    fontSize: 12,
    color: COLORS.gray[500],
    textAlign: 'center',
  },
});

export default CategoryCard;

