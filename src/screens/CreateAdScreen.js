import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Modal,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useUser } from '../context/UserContext';
import { useBLEService } from '../services/BLEService';

const AD_TYPES = [
  { id: 'sell', label: 'Продажа', icon: 'cash-outline' },
  { id: 'buy', label: 'Покупка', icon: 'card-outline' },
  { id: 'service', label: 'Услуга', icon: 'construct-outline' },
  { id: 'giveaway', label: 'Даром', icon: 'gift-outline' },
];

const CATEGORIES = [
  'Электроника',
  'Одежда',
  'Мебель',
  'Автомобили',
  'Недвижимость',
  'Спорт',
  'Хобби',
  'Книги',
  'Детские товары',
  'Животные',
  'Другое'
];

const CreateAdScreen = () => {
  const navigation = useNavigation();
  const { user } = useUser();
  const { sendMessage } = useBLEService();
  
  const [formData, setFormData] = useState({
    type: 'sell',
    title: '',
    description: '',
    price: '',
    category: '',
    image: null
  });

  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImagePicker = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Ошибка', 'Нужно разрешение на доступ к галерее');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        handleInputChange('image', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Ошибка', 'Не удалось выбрать изображение');
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, введите заголовок объявления');
      return false;
    }
    
    if (!formData.description.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, введите описание');
      return false;
    }

    if (formData.type === 'sell' && !formData.price.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, укажите цену');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const adData = {
        id: Date.now().toString(),
        ...formData,
        author: user,
        timestamp: Date.now(),
        createdAt: new Date().toISOString()
      };

      await new Promise(resolve => setTimeout(resolve, 1000));

      Alert.alert(
        'Успешно!',
        'Объявление создано и будет видно соседям поблизости',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error creating ad:', error);
      Alert.alert('Ошибка', 'Не удалось создать объявление');
    } finally {
      setIsLoading(false);
    }
  };

  const renderTypeModal = () => (
    <Modal
      visible={showTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTypeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Тип объявления</Text>
          <FlatList
            data={AD_TYPES}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  formData.type === item.id && styles.modalItemSelected
                ]}
                onPress={() => {
                  handleInputChange('type', item.id);
                  setShowTypeModal(false);
                }}
              >
                <Ionicons 
                  name={item.icon} 
                  size={24} 
                  color={formData.type === item.id ? '#007AFF' : '#666'} 
                />
                <Text style={[
                  styles.modalItemText,
                  formData.type === item.id && styles.modalItemTextSelected
                ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setShowTypeModal(false)}
          >
            <Text style={styles.modalCloseButtonText}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Категория</Text>
          <FlatList
            data={CATEGORIES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  formData.category === item && styles.modalItemSelected
                ]}
                onPress={() => {
                  handleInputChange('category', item);
                  setShowCategoryModal(false);
                }}
              >
                <Text style={[
                  styles.modalItemText,
                  formData.category === item && styles.modalItemTextSelected
                ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setShowCategoryModal(false)}
          >
            <Text style={styles.modalCloseButtonText}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const selectedType = AD_TYPES.find(type => type.id === formData.type);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Создать объявление</Text>
        </View>

        <View style={styles.form}>
          {/* Image Section */}
          <View style={styles.imageSection}>
            <Text style={styles.label}>Фотография</Text>
            <TouchableOpacity style={styles.imagePicker} onPress={handleImagePicker}>
              {formData.image ? (
                <Image source={{ uri: formData.image }} style={styles.selectedImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="camera-outline" size={40} color="#ccc" />
                  <Text style={styles.imagePlaceholderText}>Добавить фото</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Type Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Тип объявления *</Text>
            <TouchableOpacity 
              style={styles.pickerButton}
              onPress={() => setShowTypeModal(true)}
            >
              <Ionicons name={selectedType.icon} size={20} color="#007AFF" />
              <Text style={styles.pickerButtonText}>{selectedType.label}</Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Category Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Категория</Text>
            <TouchableOpacity 
              style={styles.pickerButton}
              onPress={() => setShowCategoryModal(true)}
            >
              <Text style={styles.pickerButtonText}>
                {formData.category || 'Выберите категорию'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Заголовок *</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
              placeholder="Краткое описание товара или услуги"
              maxLength={100}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Описание *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              placeholder="Подробное описание..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
          </View>

          {/* Price */}
          {(formData.type === 'sell' || formData.type === 'buy') && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Цена *</Text>
              <TextInput
                style={styles.input}
                value={formData.price}
                onChangeText={(value) => handleInputChange('price', value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Создание...' : 'Создать объявление'}
            </Text>
          </TouchableOpacity>
        </View>

        {renderTypeModal()}
        {renderCategoryModal()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    flex: 1,
  },
  imageSection: {
    marginBottom: 24,
  },
  imagePicker: {
    marginTop: 8,
  },
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  imagePlaceholder: {
    height: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    color: '#666',
    fontSize: 16,
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 100,
  },
  pickerButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    marginLeft: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 8,
  },
  modalItemSelected: {
    backgroundColor: '#f0f8ff',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  modalItemTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  modalCloseButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  modalCloseButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
});

export default CreateAdScreen;
