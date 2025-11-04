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
  Modal,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useUser } from '../context/UserContext';
import { useBLEService } from '../services/BLEService';

const ACTIVITIES = [
  { id: 'drinking', label: 'Побухать', icon: 'wine-outline', description: 'Выпить вина, пива или других напитков' },
  { id: 'party', label: 'Тусовка', icon: 'musical-notes-outline', description: 'Весело провести время, танцы, музыка' },
  { id: 'sports', label: 'Спорт', icon: 'football-outline', description: 'Футбол, баскетбол, бег, фитнес' },
  { id: 'gaming', label: 'Игры', icon: 'game-controller-outline', description: 'Настольные игры, видеоигры' },
  { id: 'walking', label: 'Прогулка', icon: 'walk-outline', description: 'Прогулка по району, парку' },
  { id: 'coffee', label: 'Кофе', icon: 'cafe-outline', description: 'Встретиться за чашкой кофе' },
];

const CreateCompanionAdScreen = () => {
  const navigation = useNavigation();
  const { user } = useUser();
  const { sendMessage } = useBLEService();
  
  const [formData, setFormData] = useState({
    activity: 'drinking',
    description: '',
    time: new Date(),
    maxPeople: 4,
    location: '',
    preferences: ''
  });

  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.description.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, опишите что планируете делать');
      return false;
    }
    
    if (formData.time <= new Date()) {
      Alert.alert('Ошибка', 'Время должно быть в будущем');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const companionAd = {
        id: Date.now().toString(),
        ...formData,
        author: user,
        timestamp: Date.now(),
        createdAt: new Date().toISOString(),
        type: 'companion'
      };

      await new Promise(resolve => setTimeout(resolve, 1000));

      Alert.alert(
        'Успешно!',
        'Объявление о поиске компании создано. Соседи смогут вас найти!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error creating companion ad:', error);
      Alert.alert('Ошибка', 'Не удалось создать объявление');
    } finally {
      setIsLoading(false);
    }
  };

  const renderActivityModal = () => (
    <Modal
      visible={showActivityModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowActivityModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Выберите активность</Text>
          <FlatList
            data={ACTIVITIES}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  formData.activity === item.id && styles.modalItemSelected
                ]}
                onPress={() => {
                  handleInputChange('activity', item.id);
                  setShowActivityModal(false);
                }}
              >
                <View style={styles.modalItemContent}>
                  <Ionicons 
                    name={item.icon} 
                    size={24} 
                    color={formData.activity === item.id ? '#007AFF' : '#666'} 
                  />
                  <View style={styles.modalItemText}>
                    <Text style={[
                      styles.modalItemTitle,
                      formData.activity === item.id && styles.modalItemTitleSelected
                    ]}>
                      {item.label}
                    </Text>
                    <Text style={styles.modalItemDescription}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setShowActivityModal(false)}
          >
            <Text style={styles.modalCloseButtonText}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderTimePicker = () => (
    <Modal
      visible={showTimePicker}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTimePicker(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Выберите время</Text>
          <DateTimePicker
            value={formData.time}
            mode="datetime"
            display="default"
            onChange={(event, selectedDate) => {
              setShowTimePicker(false);
              if (selectedDate) {
                handleInputChange('time', selectedDate);
              }
            }}
            minimumDate={new Date()}
          />
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setShowTimePicker(false)}
          >
            <Text style={styles.modalCloseButtonText}>Готово</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const selectedActivity = ACTIVITIES.find(activity => activity.id === formData.activity);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Ищу компанию</Text>
          <Text style={styles.subtitle}>Создайте объявление для поиска соседей для совместного времяпрепровождения</Text>
        </View>

        <View style={styles.form}>
          {/* Activity Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Что планируете делать? *</Text>
            <TouchableOpacity 
              style={styles.pickerButton}
              onPress={() => setShowActivityModal(true)}
            >
              <Ionicons name={selectedActivity.icon} size={20} color="#007AFF" />
              <View style={styles.pickerButtonContent}>
                <Text style={styles.pickerButtonText}>{selectedActivity.label}</Text>
                <Text style={styles.pickerButtonSubtext}>{selectedActivity.description}</Text>
              </View>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Time Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Когда? *</Text>
            <TouchableOpacity 
              style={styles.pickerButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color="#007AFF" />
              <Text style={styles.pickerButtonText}>
                {formData.time.toLocaleString('ru-RU', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Max People */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Сколько человек ищете? *</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => handleInputChange('maxPeople', Math.max(1, formData.maxPeople - 1))}
              >
                <Ionicons name="remove" size={20} color="#007AFF" />
              </TouchableOpacity>
              <Text style={styles.counterText}>{formData.maxPeople}</Text>
              <TouchableOpacity
                style={styles.counterButton}
                onPress={() => handleInputChange('maxPeople', Math.min(10, formData.maxPeople + 1))}
              >
                <Ionicons name="add" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Где встречаемся?</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              placeholder="Например: у подъезда, в парке, дома..."
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Расскажите подробнее *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              placeholder="Опишите что планируете делать, какие у вас предпочтения..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
          </View>

          {/* Preferences */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Дополнительные пожелания</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.preferences}
              onChangeText={(value) => handleInputChange('preferences', value)}
              placeholder="Возраст, пол, интересы... (необязательно)"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              maxLength={300}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Ionicons name="people-outline" size={20} color="#fff" />
            <Text style={styles.buttonText}>
              {isLoading ? 'Создание...' : 'Найти компанию'}
            </Text>
          </TouchableOpacity>
        </View>

        {renderActivityModal()}
        {renderTimePicker()}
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  form: {
    flex: 1,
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
  },
  pickerButtonContent: {
    flex: 1,
    marginLeft: 12,
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  pickerButtonSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  counterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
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
    borderRadius: 12,
    marginBottom: 8,
  },
  modalItemSelected: {
    backgroundColor: '#f0f8ff',
  },
  modalItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalItemText: {
    flex: 1,
    marginLeft: 12,
  },
  modalItemTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  modalItemTitleSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  modalItemDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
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

export default CreateCompanionAdScreen;
