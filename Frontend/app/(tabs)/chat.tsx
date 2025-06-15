import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string>('');
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Quick topic suggestions
  const quickTopics = [
    '📚 Math Help',
    '🧪 Science Facts',
    '📝 Essay Tips',
    '🌍 History Quiz',
    '💡 Study Tips'
  ];

  useEffect(() => {
    checkConnection();
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Slide up animation
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    // Pulse animation for connection status
    if (isConnected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isConnected]);

  const checkConnection = async () => {
    try {
      console.log('Checking backend connection...');
      const response = await fetch('http://localhost:5001/health', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Backend connected:', data);
        setIsConnected(true);
        setConnectionError('');
      } else {
        console.error('Backend connection failed:', response.status);
        setIsConnected(false);
        setConnectionError(`Connection failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Backend connection error:', error);
      setIsConnected(false);
      setConnectionError('Failed to connect to backend');
    }
  };

  const sendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputText.trim();
    if (!textToSend) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      console.log('Sending message to backend:', userMessage.text);
      
      const response = await fetch('http://localhost:5001/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Backend response:', data);

        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response || 'No response received',
          sender: 'ai',
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiMessage]);
      } else {
        console.error('Chat request failed:', response.status);
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Sorry, I encountered an error. Please try again.',
          sender: 'ai',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Connection error. Please check if the backend is running.',
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: any) => {
    if (event.nativeEvent.key === 'Enter') {
      sendMessage();
    }
  };

  const TypingIndicator = () => (
    <View style={styles.typingContainer}>
      <View style={styles.typingDots}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            style={[
              styles.typingDot,
              {
                transform: [{
                  translateY: pulseAnim.interpolate({
                    inputRange: [1, 1.2],
                    outputRange: [0, -5],
                  })
                }]
              }
            ]}
          />
        ))}
      </View>
      <Text style={styles.typingText}>AI is thinking...</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Gradient Background */}
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Animated Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <BlurView intensity={20} style={styles.headerBlur}>
          <Text style={styles.headerTitle}>StudyAI ✨</Text>
          <View style={styles.statusContainer}>
            <Animated.View 
              style={[
                styles.statusDot, 
                { 
                  backgroundColor: isConnected ? '#4CAF50' : '#F44336',
                  transform: [{ scale: pulseAnim }]
                }
              ]} 
            />
            <Text style={styles.statusText}>
              {isConnected ? 'AI Connected' : 'AI Disconnected'}
            </Text>
            <TouchableOpacity onPress={checkConnection} style={styles.refreshButton}>
              <Text style={styles.refreshText}>🔄</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>

      {/* Quick Topics */}
      {messages.length === 0 && (
        <Animated.View 
          style={[
            styles.quickTopicsContainer,
            { 
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.quickTopicsTitle}>Quick Start Topics</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {quickTopics.map((topic, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickTopicButton}
                onPress={() => sendMessage(`Help me with ${topic.slice(2)}`)}
              >
                <LinearGradient
                  colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                  style={styles.quickTopicGradient}
                >
                  <Text style={styles.quickTopicText}>{topic}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {/* Chat Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message, index) => (
          <Animated.View
            key={message.id}
            style={[
              styles.messageContainer,
              message.sender === 'user' ? styles.userMessage : styles.aiMessage,
              {
                opacity: fadeAnim,
                transform: [{
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 50],
                    outputRange: [0, 20],
                  })
                }]
              }
            ]}
          >
            <BlurView 
              intensity={message.sender === 'user' ? 15 : 10} 
              style={[
                styles.messageBlur,
                message.sender === 'user' ? styles.userMessageBlur : styles.aiMessageBlur
              ]}
            >
              <Text style={[
                styles.messageText,
                message.sender === 'user' ? styles.userMessageText : styles.aiMessageText
              ]}>
                {message.text}
              </Text>
              <Text style={styles.timestamp}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </BlurView>
          </Animated.View>
        ))}
        
        {isLoading && <TypingIndicator />}
      </ScrollView>

      {/* Enhanced Input Area */}
      <Animated.View 
        style={[
          styles.inputContainer,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <BlurView intensity={20} style={styles.inputBlur}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask me anything about your studies..."
            placeholderTextColor="rgba(255,255,255,0.7)"
            multiline
            onKeyPress={handleKeyPress}
          />
          <TouchableOpacity
            style={[styles.sendButton, { opacity: inputText.trim() ? 1 : 0.5 }]}
            onPress={() => sendMessage()}
            disabled={!inputText.trim() || isLoading}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.sendButtonGradient}
            >
              <Text style={styles.sendButtonText}>✨ Send</Text>
            </LinearGradient>
          </TouchableOpacity>
        </BlurView>
      </Animated.View>

      {/* Connection Error Banner */}
      {connectionError && (
        <Animated.View style={[styles.errorBanner, { opacity: fadeAnim }]}>
          <BlurView intensity={15} style={styles.errorBlur}>
            <Text style={styles.errorText}>{connectionError}</Text>
          </BlurView>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerBlur: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    marginRight: 8,
    fontWeight: '500',
  },
  refreshButton: {
    padding: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
  },
  refreshText: {
    fontSize: 16,
  },
  quickTopicsContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  quickTopicsTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  quickTopicButton: {
    marginRight: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  quickTopicGradient: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  quickTopicText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  messagesContainer: {
    flex: 1,
    padding: 16,
  },
  messageContainer: {
    marginVertical: 6,
    maxWidth: '85%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  aiMessage: {
    alignSelf: 'flex-start',
  },
  messageBlur: {
    padding: 14,
  },
  userMessageBlur: {
    backgroundColor: 'rgba(102, 126, 234, 0.8)',
  },
  aiMessageBlur: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: 'white',
  },
  aiMessageText: {
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 6,
    alignSelf: 'flex-end',
    opacity: 0.7,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    marginVertical: 8,
    alignSelf: 'flex-start',
    maxWidth: '70%',
  },
  typingDots: {
    flexDirection: 'row',
    marginRight: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.8)',
    marginHorizontal: 2,
  },
  typingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  inputBlur: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
    maxHeight: 120,
    color: 'white',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  sendButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  sendButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  errorBlur: {
    padding: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
  },
  errorText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});