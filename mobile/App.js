import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Linking
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const API_BASE = 'http://localhost:5000'; 
const SWAGGER_URL = `${API_BASE}/api-docs`;

const NOBZO_COLORS = {
  primary: '#0EA5E9',       
  secondary: '#F97316',     
  accent: '#A21CAF',        
  lightBlue: '#E0F2FE',
  lightOrange: '#FFEDD5',
  bg: '#F0F9FF',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  success: '#10B981',
  danger: '#DC2626'
};


const openSwagger = () => {
  if (typeof window !== 'undefined') {
    window.open(SWAGGER_URL, '_blank');
  } else {
    Linking.openURL(SWAGGER_URL);
  }
};

// LANDING SCREEN 
function LandingScreen({ navigation }) {
  return (
    <ScrollView style={styles.landingContainer}>
      {/* Navbar */}
      <View style={styles.landingNav}>
        <Text style={styles.landingBrand}>NOBZO</Text>
        <View style={styles.landingNavBtns}>
          <TouchableOpacity onPress={() => navigation.navigate('Auth', { isLogin: true })}>
            <Text style={styles.navLogin}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navSignUpBtn}
            onPress={() => navigation.navigate('Auth', { isLogin: false })}
          >
            <Text style={styles.navSignUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTag}>FIND YOUR PERFECT SPACE</Text>
        <Text style={styles.heroTitle}>Discover Modern Properties in Lagos</Text>
        <Text style={styles.heroSubtitle}>
          Browse verified apartments, duplexes, and studio spaces with transparent pricing and instant details.
        </Text>
        <TouchableOpacity
          style={styles.heroBtn}
          onPress={() => navigation.navigate('Auth', { isLogin: true })}
        >
          <Text style={styles.heroBtnText}>Explore Properties →</Text>
        </TouchableOpacity>
        <Text style={styles.heroNote}>🔒 Login required to view listings</Text>

        {/* API Docs button fixed */}
        <TouchableOpacity onPress={openSwagger} style={{ marginTop: 14 }}>
          <Text style={{ color: NOBZO_COLORS.accent, fontWeight: '700' }}>
            View API Documentation (Swagger) →
          </Text>
        </TouchableOpacity>
      </View>

      {/* Customer-focused Feature Cards */}
      <View style={styles.featuresGrid}>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🏠</Text>
          <Text style={styles.featureTitle}>Verified Properties</Text>
          <Text style={styles.featureText}>Every listing is checked and trusted.</Text>
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>💰</Text>
          <Text style={styles.featureTitle}>Transparent Pricing</Text>
          <Text style={styles.featureText}>No hidden fees. Clear costs upfront.</Text>
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📍</Text>
          <Text style={styles.featureTitle}>Prime Locations</Text>
          <Text style={styles.featureText}>Homes in Lagos' best neighborhoods.</Text>
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🛡️</Text>
          <Text style={styles.featureTitle}>Safe & Secure</Text>
          <Text style={styles.featureText}>Your data and transactions protected.</Text>
        </View>
      </View>

      <View style={styles.landingFooter}>
        <Text style={styles.footerText}>© 2026 NOBZO Verse Limited</Text>
      </View>
    </ScrollView>
  );
}

// AUTH SCREEN 
function AuthScreen({ route, navigation }) {
  const initialLogin = route.params?.isLogin ?? true;
  const [isLogin, setIsLogin] = useState(initialLogin);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setError(null);
    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin ? { email, password } : { name, email, password };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Authentication failed');

      
      global.__NOBZO_TOKEN__ = data.token;

      navigation.replace('PropertyList');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.authContainer}>
      <View style={styles.authHeader}>
        <Text style={styles.brand}>NOBZO</Text>
        <Text style={styles.subtitle}>Find Your Perfect Space</Text>
        <View style={styles.accentRow}>
          <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.secondary }]} />
          <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.primary }]} />
          <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.accent }]} />
        </View>
      </View>

      <View style={styles.authCard}>
        <Text style={styles.authTitle}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
        {error && <Text style={styles.authError}>{error}</Text>}

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor={NOBZO_COLORS.muted}
            value={name}
            onChangeText={setName}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email Address"
          placeholderTextColor={NOBZO_COLORS.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={NOBZO_COLORS.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.authBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.authBtnText}>{isLogin ? 'Login' : 'Sign Up'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(null); }}>
          <Text style={styles.switchText}>
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace('Landing')}>
          <Text style={[styles.switchText, { color: NOBZO_COLORS.muted, marginTop: 10 }]}>
            ← Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// PROTECTED LISTING SCREEN 
function PropertyListScreen({ navigation }) {
  const [properties, setProperties] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Add property modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newImage, setNewImage] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);

  const fetchProperties = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_BASE}/api/properties`);
      if (!response.ok) throw new Error('Failed to load properties');
      const data = await response.json();
      setProperties(data);
      setFiltered(data);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  const locations = ['All', ...new Set(properties.map(p => p.location.split(',')[0].trim()))];

  useEffect(() => {
    let list = properties;
    if (selectedLocation !== 'All') {
      list = list.filter(p => p.location.includes(selectedLocation));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        p => p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)
      );
    }
    setFiltered(list);
  }, [search, selectedLocation, properties]);

  const handleLogout = () => {
    global.__NOBZO_TOKEN__ = null;
    navigation.replace('Landing');
  };

  const handleAddProperty = async () => {
    setAddError(null);
    if (!newTitle || !newDescription || !newPrice || !newLocation || !newImage) {
      setAddError('All fields are required');
      return;
    }
    setAddLoading(true);
    try {
      const token = global.__NOBZO_TOKEN__;
      const response = await fetch(`${API_BASE}/api/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
          price: Number(newPrice),
          location: newLocation,
          image: newImage
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to add property');

      setShowAddModal(false);
      setNewTitle('');
      setNewDescription('');
      setNewPrice('');
      setNewLocation('');
      setNewImage('');
      fetchProperties();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAddLoading(false);
    }
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={NOBZO_COLORS.primary} />
      <Text style={styles.stateText}>Loading properties...</Text>
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>Oops!</Text>
      <Text style={styles.stateText}>{error}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={fetchProperties}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  if (properties.length === 0) return (
    <View style={styles.center}>
      <Text style={styles.emptyTitle}>No Properties Yet</Text>
      <Text style={styles.stateText}>Check back later for new listings.</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={fetchProperties}>
        <Text style={styles.retryText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.brand}>NOBZO</Text>
          <Text style={styles.subtitle}>Find Your Perfect Space</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.accentRowLeft}>
        <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.secondary }]} />
        <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.primary }]} />
        <View style={[styles.accentDot, { backgroundColor: NOBZO_COLORS.accent }]} />
      </View>

      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title or location..."
          placeholderTextColor={NOBZO_COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 4 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {locations.map((loc) => (
            <TouchableOpacity
              key={loc}
              style={[styles.chip, selectedLocation === loc && styles.chipActive]}
              onPress={() => setSelectedLocation(loc)}
            >
              <Text style={[styles.chipText, selectedLocation === loc && styles.chipTextActive]}>
                {loc}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.resultCount}>
        Available Properties ({filtered.length})
      </Text>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchProperties(); }}
            tintColor={NOBZO_COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>No Matches</Text>
            <Text style={styles.stateText}>Try a different search or filter.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('PropertyDetail', { property: item })}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.badge}><Text style={styles.badgeText}>Available</Text></View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.cardLocation} numberOfLines={1}>📍 {item.location}</Text>
              <Text style={styles.cardPrice}>₦{Number(item.price).toLocaleString()}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* ADD PROPERTY MODAL */}
      {showAddModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add New Property</Text>
            {addError && <Text style={styles.authError}>{addError}</Text>}
            <TextInput style={styles.input} placeholder="Title" placeholderTextColor={NOBZO_COLORS.muted} value={newTitle} onChangeText={setNewTitle} />
            <TextInput style={styles.input} placeholder="Description" placeholderTextColor={NOBZO_COLORS.muted} value={newDescription} onChangeText={setNewDescription} />
            <TextInput style={styles.input} placeholder="Price (₦)" placeholderTextColor={NOBZO_COLORS.muted} keyboardType="numeric" value={newPrice} onChangeText={setNewPrice} />
            <TextInput style={styles.input} placeholder="Location" placeholderTextColor={NOBZO_COLORS.muted} value={newLocation} onChangeText={setNewLocation} />
            <TextInput style={styles.input} placeholder="Image URL" placeholderTextColor={NOBZO_COLORS.muted} value={newImage} onChangeText={setNewImage} />
            <TouchableOpacity style={styles.authBtn} onPress={handleAddProperty} disabled={addLoading}>
              {addLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.authBtnText}>Save Property</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.switchText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

// DETAIL SCREEN 
function PropertyDetailScreen({ route }) {
  const { property } = route.params;
  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: property.image }} style={styles.detailImage} />
      <View style={styles.detailBody}>
        <View style={styles.detailBadge}><Text style={styles.badgeText}>Available</Text></View>
        <Text style={styles.detailTitle}>{property.title}</Text>
        <Text style={styles.detailLocation}>📍 {property.location}</Text>
        <Text style={styles.detailPrice}>₦{Number(property.price).toLocaleString()}</Text>
        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.detailDescription}>{property.description}</Text>
        <TouchableOpacity style={styles.ctaButton}>
          <Text style={styles.ctaText}>Contact Agent</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Landing" component={LandingScreen} />
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="PropertyList" component={PropertyListScreen} />
        <Stack.Screen
          name="PropertyDetail"
          component={PropertyDetailScreen}
          options={{
            headerShown: true,
            title: 'Property Details',
            headerStyle: { backgroundColor: NOBZO_COLORS.primary },
            headerTintColor: '#fff'
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  // Landing
  landingContainer: { flex: 1, backgroundColor: NOBZO_COLORS.bg },
  landingNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  landingBrand: { fontSize: 24, fontWeight: '900', color: NOBZO_COLORS.accent },
  landingNavBtns: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navLogin: { color: NOBZO_COLORS.primary, fontWeight: '700', fontSize: 15 },
  navSignUpBtn: { backgroundColor: NOBZO_COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  navSignUpText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  hero: { padding: 28, backgroundColor: '#fff', alignItems: 'center', margin: 16, borderRadius: 20, elevation: 3 },
  heroTag: { color: NOBZO_COLORS.secondary, fontWeight: '800', fontSize: 12, letterSpacing: 1.5, marginBottom: 8 },
  heroTitle: { fontSize: 26, fontWeight: '900', color: NOBZO_COLORS.text, textAlign: 'center', marginBottom: 10 },
  heroSubtitle: { fontSize: 15, color: NOBZO_COLORS.muted, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  heroBtn: { backgroundColor: NOBZO_COLORS.primary, paddingHorizontal: 26, paddingVertical: 14, borderRadius: 12, width: '100%', alignItems: 'center' },
  heroBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  heroNote: { marginTop: 12, color: NOBZO_COLORS.muted, fontSize: 12 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16, gap: 12 },
  featureCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, width: '47%', marginBottom: 12, elevation: 2 },
  featureIcon: { fontSize: 22, marginBottom: 6 },
  featureTitle: { fontWeight: '800', color: NOBZO_COLORS.text, fontSize: 15, marginBottom: 4 },
  featureText: { color: NOBZO_COLORS.muted, fontSize: 13 },
  landingFooter: { padding: 24, alignItems: 'center' },
  footerText: { color: NOBZO_COLORS.muted, fontSize: 12 },

  // Auth
  authContainer: { flex: 1, backgroundColor: NOBZO_COLORS.bg, justifyContent: 'center', padding: 24 },
  authHeader: { alignItems: 'center', marginBottom: 28 },
  authCard: { backgroundColor: '#fff', borderRadius: 20, padding: 24, elevation: 5 },
  authTitle: { fontSize: 22, fontWeight: '800', color: NOBZO_COLORS.text, marginBottom: 16, textAlign: 'center' },
  authError: { color: NOBZO_COLORS.danger, marginBottom: 10, textAlign: 'center' },
  input: { backgroundColor: NOBZO_COLORS.bg, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12, fontSize: 15, color: NOBZO_COLORS.text, borderWidth: 1, borderColor: NOBZO_COLORS.lightBlue },
  authBtn: { backgroundColor: NOBZO_COLORS.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  authBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  switchText: { marginTop: 16, color: NOBZO_COLORS.accent, textAlign: 'center', fontWeight: '600' },

  // Shared
  container: { flex: 1, backgroundColor: NOBZO_COLORS.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: NOBZO_COLORS.bg },
  stateText: { marginTop: 12, color: NOBZO_COLORS.muted, fontSize: 15, textAlign: 'center' },
  errorTitle: { fontSize: 22, fontWeight: '700', color: NOBZO_COLORS.danger, marginBottom: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: NOBZO_COLORS.primary, marginBottom: 8 },
  retryBtn: { marginTop: 20, backgroundColor: NOBZO_COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  brand: { fontSize: 28, fontWeight: '900', color: NOBZO_COLORS.accent, letterSpacing: 1 },
  subtitle: { color: NOBZO_COLORS.muted, marginTop: 2, fontSize: 13 },
  logoutBtn: { backgroundColor: NOBZO_COLORS.secondary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginLeft: 6 },
  logoutText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  accentRow: { flexDirection: 'row', marginTop: 8, gap: 6 },
  accentRowLeft: { flexDirection: 'row', marginLeft: 20, marginTop: 6, gap: 6 },
  accentDot: { width: 22, height: 4, borderRadius: 2 },
  searchWrapper: { paddingHorizontal: 20, paddingVertical: 8 },
  searchInput: { backgroundColor: NOBZO_COLORS.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: NOBZO_COLORS.text, borderWidth: 1, borderColor: NOBZO_COLORS.lightBlue },

  // Chips & Grid
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  chipActive: {
    backgroundColor: NOBZO_COLORS.primary,
    borderColor: NOBZO_COLORS.primary
  },
  chipText: {
    color: NOBZO_COLORS.text,
    fontSize: 13,
    fontWeight: '600'
  },
  chipTextActive: {
    color: '#fff'
  },
  resultCount: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 2,
    color: NOBZO_COLORS.muted,
    fontSize: 13,
    fontWeight: '600'
  },
  card: {
    backgroundColor: NOBZO_COLORS.card,
    borderRadius: 16,
    width: '48.5%',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  cardImage: { width: '100%', height: 120 },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: NOBZO_COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 10 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: NOBZO_COLORS.text },
  cardLocation: { color: NOBZO_COLORS.muted, marginTop: 3, fontSize: 12 },
  cardPrice: { color: NOBZO_COLORS.primary, fontSize: 14, fontWeight: '900', marginTop: 6 },

  // Detail
  detailImage: { width: '100%', height: 260 },
  detailBody: { padding: 20 },
  detailBadge: { alignSelf: 'flex-start', backgroundColor: NOBZO_COLORS.secondary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  detailTitle: { fontSize: 24, fontWeight: '800', color: NOBZO_COLORS.text },
  detailLocation: { color: NOBZO_COLORS.muted, marginTop: 6, fontSize: 15 },
  detailPrice: { color: NOBZO_COLORS.primary, fontSize: 22, fontWeight: '900', marginTop: 12 },
  sectionLabel: { marginTop: 24, fontSize: 16, fontWeight: '700', color: NOBZO_COLORS.text },
  detailDescription: { marginTop: 8, color: NOBZO_COLORS.muted, fontSize: 15, lineHeight: 22 },
  ctaButton: { marginTop: 28, backgroundColor: NOBZO_COLORS.secondary, borderWidth: 2, borderColor: NOBZO_COLORS.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  // Add Button & Modal
  addBtn: {
    backgroundColor: NOBZO_COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 6
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13
  },
  modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'center',
    padding: 20,
    zIndex: 999
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: NOBZO_COLORS.text,
    marginBottom: 12,
    textAlign: 'center'
  }
});