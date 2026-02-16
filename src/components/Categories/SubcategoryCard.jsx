import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import { COLORS } from '../../utils/constants';

const SCREEN_WIDTH = Dimensions.get('window').width;

function SubcategoryCard({ subcategory, categoryName, onPress }) {
  return (
      <View style={styles.container}>
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.7}
        >
          <Text style={styles.name} numberOfLines={1}>
            {subcategory.name}
          </Text>
        </TouchableOpacity>
        <View style={styles.divider} />
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  card: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  name: {
    fontSize: 16,
    color: '#333',
    fontWeight: '400',
    fontFamily: 'Inter-Bold',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#dfdede',
  },
});

export default SubcategoryCard;

/*
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import { Feather as Icon } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
const numColumns = 3;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_MARGIN = 8; // margin between cards
const CARD_WIDTH = (SCREEN_WIDTH - 16 * 2 - CARD_MARGIN * (numColumns - 1)) / numColumns; // container padding 16

function SubcategoryCard({ subcategory, categoryName, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.emoji}>{subcategory.emoji || '📦'}</Text>
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {subcategory.name}
      </Text>
      {subcategory.count !== undefined && subcategory.count !== null && (
        <Text style={styles.count}>
          {subcategory.count} {subcategory.count === 1 ? 'ad' : 'ads'}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexDirection: 'row',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  emoji: {
    fontSize: 28,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray[900],
    textAlign: 'center',
    marginBottom: 4,
    marginStart:6,
  },
  count: {
    fontSize: 11,
    color: COLORS.gray[500],
    textAlign: 'center',
  },
});

export default SubcategoryCard;

*/
