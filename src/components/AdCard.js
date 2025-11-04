import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SignalStrengthIndicator from './SignalStrengthIndicator';

const { width } = Dimensions.get('window');

const AdCard = ({ ad, onPress, onChat }) => {
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return `${minutes}м назад`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}ч назад`;
    } else {
      return date.toLocaleDateString('ru-RU');
    }
  };

  const getAdTypeIcon = (type) => {
    switch (type) {
      case 'sell':
        return 'cash-outline';
      case 'buy':
        return 'card-outline';
      case 'service':
        return 'construct-outline';
      case 'giveaway':
        return 'gift-outline';
      default:
        return 'ellipse-outline';
    }
  };

  const getAdTypeText = (type) => {
    switch (type) {
      case 'sell':
        return 'Продажа';
      case 'buy':
        return 'Покупка';
      case 'service':
        return 'Услуга';
      case 'giveaway':
        return 'Даром';
      default:
        return 'Объявление';
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.imageContainer}>
        {ad.image ? (
          <Image source={{ uri: ad.image }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={40} color="#ccc" />
          </View>
        )}
        <View style={styles.typeBadge}>
          <Ionicons name={getAdTypeIcon(ad.type)} size={16} color="#fff" />
          <Text style={styles.typeText}>{getAdTypeText(ad.type)}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {ad.title}
          </Text>
          <View style={styles.priceContainer}>
            {ad.price && (
              <Text style={styles.price}>{ad.price} ₽</Text>
            )}
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {ad.description}
        </Text>

        <View style={styles.footer}>
          <View style={styles.locationInfo}>
            <SignalStrengthIndicator strength={ad.signalStrength} />
            <Text style={styles.distance}>
              {ad.distance ? `${Math.round(ad.distance)}м` : ''}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.chatButton}
              onPress={onChat}
            >
              <Ionicons name="chatbubble-outline" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.metaInfo}>
          <Text style={styles.author}>{ad.author?.name || 'Неизвестно'}</Text>
          <Text style={styles.time}>{formatDate(ad.timestamp)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    height: 180,
  },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distance: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
  },
  chatButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
  },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  author: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
});

export default AdCard;
