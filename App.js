import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, Keyboard, Linking, Pressable,
  ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { searchMeals, getMeal, getIngredients, getInstructions } from './src/api';

const C = { bg: '#F7F4EC', paper: '#FFFFFF', ink: '#172B23', muted: '#55675E',
  green: '#245B43', pale: '#E6EEE3', border: '#E0E5DC', accent: '#EBCB83', error: '#9D3B32' };
const Stack = createNativeStackNavigator();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors,
  primary: C.green, background: C.bg, card: C.bg, text: C.ink, border: C.border } };

function Button({ title, onPress, secondary = false }) {
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && { color: C.green }]}>{title}</Text>
  </Pressable>;
}

function MealImage({ uri, style }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);
  return uri && !failed
    ? <Image source={{ uri }} style={style} resizeMode="cover" onError={() => setFailed(true)} accessibilityIgnoresInvertColors />
    : <View style={[style, styles.imageFallback]}><Text style={styles.fallbackText}>Mealcraft</Text></View>;
}

function StatePanel({ title, message, action, onAction, loading = false, error = false }) {
  return <View style={styles.statePanel} accessibilityLiveRegion="polite">
    {loading ? <ActivityIndicator size="large" color={C.green} /> :
      <View style={[styles.stateIcon, error && { backgroundColor: '#F8E6E2' }]}>
        <Text style={[styles.stateSymbol, error && { color: C.error }]}>{error ? '!' : '⌕'}</Text>
      </View>}
    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateMessage}>{message}</Text>
    {!!action && <Button title={action} onPress={onAction} />}
  </View>;
}

function MealCard({ item, onPress }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`View recipe for ${item.strMeal}`}
    onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <MealImage uri={item.strMealThumb} style={styles.thumbnail} />
    <View style={styles.cardBody}>
      <Text style={styles.cardCategory} numberOfLines={1}>{item.strCategory || 'Recipe'}</Text>
      <Text style={styles.cardTitle} numberOfLines={2}>{item.strMeal}</Text>
      <Text style={styles.cardMeta} numberOfLines={1}>{item.strArea ? `${item.strArea} cuisine` : 'Discover the recipe'}</Text>
    </View>
    <View style={styles.arrowCircle}><Text style={styles.arrow}>›</Text></View>
  </Pressable>;
}

function ListScreen({ navigation }) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('chicken');
  const [result, setResult] = useState({ status: 'loading', meals: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    let timer;
    if (!query) {
      setResult({ status: 'idle', meals: [] });
    } else {
      setResult({ status: 'loading', meals: [] });
      timer = setTimeout(() => controller.abort(), 15000);
      searchMeals(query, controller.signal)
        .then(meals => { if (active) setResult({ status: 'success', meals }); })
        .catch(() => { if (active) setResult({ status: 'error', meals: [] }); })
        .finally(() => clearTimeout(timer));
    }
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [query, attempt]);

  function submit(term = input) {
    const cleaned = term.trim();
    setInput(cleaned);
    setResult({ status: cleaned ? 'loading' : 'idle', meals: [] });
    setQuery(cleaned);
    setAttempt(previous => previous + 1);
    Keyboard.dismiss();
  }

  function clear() { submit(''); }
  function retry() { submit(query); }
  const { status, meals } = result;
  const initial = input === '' && query === 'chicken';

  const header = <View>
    <View style={styles.brandRow}>
      <View style={styles.brandMark}><Text style={styles.brandMarkText}>m.</Text></View>
      <Text style={styles.brand}>mealcraft</Text>
      <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>RECIPE FINDER</Text></View>
    </View>
    <View style={styles.hero}>
      <View style={styles.heroCircle} /><View style={styles.heroCircleSmall} />
      <Text style={styles.heroEyebrow}>THE EVERYDAY KITCHEN</Text>
      <Text style={styles.heroTitle}>What's cooking?</Text>
      <Text style={styles.heroSubtitle}>Find something delicious to make today.</Text>
    </View>
    <View style={styles.searchRow}>
      <View style={styles.inputWrap}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput style={styles.input} value={input} onChangeText={setInput}
          placeholder="Search recipes by name" placeholderTextColor={C.muted}
          accessibilityLabel="Search recipes by name" keyboardType="default"
          autoCapitalize="none" autoCorrect={false} returnKeyType="search"
          onSubmitEditing={() => submit()} />
        {!!input && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={clear} hitSlop={8}>
          <Text style={styles.clearText}>×</Text></Pressable>}
      </View>
      <Button title="Search" onPress={() => submit()} />
    </View>
    <View style={styles.chipRow}>
      {['Chicken', 'Pasta', 'Salmon', 'Cake'].map(term => <Pressable key={term}
        accessibilityRole="button" accessibilityState={{ selected: query.toLowerCase() === term.toLowerCase() }}
        onPress={() => submit(term)} style={[styles.chip, query.toLowerCase() === term.toLowerCase() && styles.chipActive]}>
        <Text style={[styles.chipText, query.toLowerCase() === term.toLowerCase() && styles.chipTextActive]}>{term}</Text>
      </Pressable>)}
    </View>
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}><Text style={styles.eyebrow}>EXPLORE RECIPES</Text>
        <Text style={styles.sectionTitle}>{initial ? 'Chicken recipes' : query ? `Results for “${query}”` : 'Find your next meal'}</Text></View>
      {status === 'success' && <Text style={styles.count}>{meals.length} {meals.length === 1 ? 'recipe' : 'recipes'}</Text>}
    </View>
  </View>;

  return <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
    <FlatList data={status === 'success' ? meals : []} keyExtractor={item => item.idMeal}
      contentContainerStyle={styles.listContent} keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      renderItem={({ item }) => <MealCard item={item} onPress={() => navigation.navigate('Detail', { mealId: item.idMeal, mealName: item.strMeal })} />}
      ListEmptyComponent={status === 'loading' ? <StatePanel loading title="Finding recipes" message="Fetching fresh ideas from TheMealDB." /> :
        status === 'error' ? <StatePanel error title="Couldn't load recipes" message="Check your internet connection and try again." action="Try again" onAction={retry} /> :
        status === 'idle' ? <StatePanel title="What are you craving?" message="Type a meal name or select one of the suggestions above." action="Explore chicken" onAction={() => submit('chicken')} /> :
        <StatePanel title="No recipes found" message="Try a different meal name or a shorter search." action="Clear search" onAction={clear} />}
      ListFooterComponent={<Text style={styles.footer}>Recipes and photos provided by TheMealDB.</Text>} />
  </SafeAreaView>;
}

function DetailScreen({ route, navigation }) {
  const { mealId, mealName } = route.params;
  const [result, setResult] = useState({ status: 'loading', meal: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setResult({ status: 'loading', meal: null });
    const timer = setTimeout(() => controller.abort(), 15000);
    getMeal(mealId, controller.signal)
      .then(meal => { if (active) setResult({ status: 'success', meal }); })
      .catch(() => { if (active) setResult({ status: 'error', meal: null }); })
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [mealId, attempt]);
  const { status, meal } = result;
  const ingredients = meal ? getIngredients(meal) : [];
  const instructions = meal ? getInstructions(meal) : [];
  const [linkError, setLinkError] = useState(false);

  async function openVideo() {
    try { await Linking.openURL(meal.strYoutube); } catch { setLinkError(true); }
  }
  return <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
    <View style={styles.detailNav}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to recipes" onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backArrow}>‹</Text></Pressable>
      <Text style={styles.navTitle}>Recipe details</Text><View style={{ width: 44 }} />
    </View>
    {status !== 'success' ? <View style={styles.detailState}>
      <Text style={styles.sectionTitle}>{mealName}</Text>
      {status === 'loading' ? <StatePanel loading title="Loading recipe" message="Getting the ingredients and cooking instructions." /> :
        <StatePanel error title="Couldn't load this recipe" message="Check your connection and try again." action="Try again" onAction={() => setAttempt(n => n + 1)} />}
    </View> : <ScrollView contentContainerStyle={styles.detailContent}>
      <MealImage uri={meal.strMealThumb} style={styles.detailImage} />
      <View style={styles.detailIntro}>
        <Text style={styles.eyebrow}>FROM THE RECIPE COLLECTION</Text>
        <Text style={styles.detailTitle}>{meal.strMeal}</Text>
        <View style={styles.metaRow}>
          {!!meal.strCategory && <View style={styles.metaTag}><Text style={styles.metaTagText}>{meal.strCategory}</Text></View>}
          {!!meal.strArea && <View style={styles.metaTag}><Text style={styles.metaTagText}>{meal.strArea} cuisine</Text></View>}
          <View style={styles.metaTag}><Text style={styles.metaTagText}>{ingredients.length} ingredients</Text></View>
        </View>
      </View>
      <View style={styles.detailSection}>
        <View style={styles.detailSectionHead}><Text style={styles.detailSectionTitle}>Ingredients</Text><Text style={styles.count}>{ingredients.length} items</Text></View>
        {ingredients.length ? ingredients.map((ingredient, index) => <View key={`${ingredient.name}-${index}`} style={[styles.ingredientRow, index === ingredients.length - 1 && { borderBottomWidth: 0 }]}>
          <View style={styles.ingredientDot} /><Text style={styles.ingredientName}>{ingredient.name}</Text><Text style={styles.measure}>{ingredient.measure || 'Not specified'}</Text>
        </View>) : <Text style={styles.stateMessage}>Ingredients not provided.</Text>}
      </View>
      <View style={styles.detailSection}>
        <Text style={styles.detailSectionTitle}>Cooking instructions</Text>
        {instructions.length ? instructions.map((paragraph, index) => <Text key={index} style={styles.instruction}>{paragraph}</Text>) : <Text style={styles.stateMessage}>Instructions not provided.</Text>}
      </View>
      {!!meal.strYoutube && /^https?:\/\//i.test(meal.strYoutube) && <Button secondary title="Watch recipe video ↗" onPress={openVideo} />}
      {linkError && <Text style={styles.stateMessage}>Unable to open the video link.</Text>}
      <Text style={styles.footer}>Recipe and photo source: TheMealDB.</Text>
    </ScrollView>}
  </SafeAreaView>;
}

export default function App() {
  return <SafeAreaProvider><StatusBar barStyle="dark-content" backgroundColor={C.bg} />
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="Recipes" component={ListScreen} />
        <Stack.Screen name="Detail" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  </SafeAreaProvider>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  listContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16, maxWidth: 650, width: '100%', alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 22 },
  brandMark: { width: 39, height: 39, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFF', fontSize: 24, fontWeight: '900', letterSpacing: -2 },
  brand: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -1.4, flex: 1 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.pale, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 7 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.green },
  liveText: { color: C.green, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  hero: { backgroundColor: C.green, borderRadius: 24, padding: 24, overflow: 'hidden', minHeight: 158, justifyContent: 'center', marginBottom: 18 },
  heroCircle: { position: 'absolute', right: -55, top: -65, width: 205, height: 205, borderRadius: 103, borderWidth: 32, borderColor: '#387255' },
  heroCircleSmall: { position: 'absolute', right: -5, bottom: -65, width: 120, height: 120, borderRadius: 60, borderWidth: 22, borderColor: '#437E5D' },
  heroEyebrow: { color: C.accent, fontSize: 10, letterSpacing: 1.6, fontWeight: '800', marginBottom: 9 },
  heroTitle: { color: '#FFF', fontSize: 32, fontWeight: '800', letterSpacing: -1.2, marginBottom: 7 },
  heroSubtitle: { color: '#E9F0E7', fontSize: 14, lineHeight: 21, maxWidth: 240 },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  inputWrap: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: C.paper, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 12, gap: 7 },
  searchIcon: { fontSize: 26, color: C.green, fontWeight: '600' },
  input: { flex: 1, minWidth: 0, color: C.ink, fontSize: 15, paddingVertical: 14 },
  clearText: { fontSize: 25, color: C.muted, paddingHorizontal: 2 },
  button: { minHeight: 48, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 17, paddingVertical: 12 },
  buttonText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  secondaryButton: { backgroundColor: C.pale, borderWidth: 1, borderColor: C.border },
  pressed: { opacity: 0.73 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 13 },
  chip: { borderColor: C.border, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: C.paper },
  chipActive: { backgroundColor: C.green, borderColor: C.green },
  chipText: { fontSize: 12, fontWeight: '600', color: C.muted },
  chipTextActive: { color: '#FFF' },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 29, marginBottom: 14 },
  eyebrow: { color: C.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  sectionTitle: { color: C.ink, fontSize: 23, fontWeight: '800', letterSpacing: -0.65 },
  count: { color: C.muted, fontSize: 12, fontWeight: '600', paddingBottom: 3 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: C.paper, borderRadius: 19, padding: 10, borderWidth: 1, borderColor: C.border },
  thumbnail: { width: 92, height: 96, borderRadius: 13, backgroundColor: C.pale },
  cardBody: { flex: 1, minWidth: 0, gap: 5 },
  cardCategory: { color: C.green, fontSize: 10, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  cardTitle: { color: C.ink, fontSize: 17, lineHeight: 22, fontWeight: '700' },
  cardMeta: { color: C.muted, fontSize: 12 },
  arrowCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.pale, justifyContent: 'center', alignItems: 'center', marginRight: 2 },
  arrow: { color: C.green, fontSize: 24, lineHeight: 27 },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallbackText: { fontSize: 11, color: C.green, fontWeight: '700' },
  statePanel: { alignItems: 'center', backgroundColor: C.paper, borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 26, gap: 12 },
  stateIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.pale, justifyContent: 'center', alignItems: 'center' },
  stateSymbol: { color: C.green, fontSize: 27, fontWeight: '800' },
  stateTitle: { color: C.ink, fontWeight: '800', fontSize: 18, textAlign: 'center' },
  stateMessage: { color: C.muted, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  footer: { color: C.muted, fontSize: 11, textAlign: 'center', paddingVertical: 23 },
  detailNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.paper, borderColor: C.border, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  backArrow: { color: C.green, fontSize: 32, lineHeight: 35 },
  navTitle: { color: C.ink, fontSize: 16, fontWeight: '700' },
  detailContent: { paddingHorizontal: 20, paddingBottom: 14, maxWidth: 650, width: '100%', alignSelf: 'center' },
  detailState: { padding: 20, gap: 14 },
  detailImage: { width: '100%', height: 260, borderRadius: 23, backgroundColor: C.pale },
  detailIntro: { paddingTop: 22, paddingBottom: 21 },
  detailTitle: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.9, lineHeight: 37 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaTag: { backgroundColor: C.pale, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  metaTagText: { color: C.green, fontSize: 12, fontWeight: '700' },
  detailSection: { backgroundColor: C.paper, padding: 18, borderRadius: 19, borderWidth: 1, borderColor: C.border, marginBottom: 15 },
  detailSectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  detailSectionTitle: { color: C.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderColor: C.border, paddingVertical: 13 },
  ingredientDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.green },
  ingredientName: { flex: 1, color: C.ink, fontSize: 14, fontWeight: '600' },
  measure: { flexShrink: 1, maxWidth: '45%', color: C.muted, fontSize: 13, textAlign: 'right' },
  instruction: { color: C.muted, fontSize: 15, lineHeight: 24, marginTop: 12 },
});
