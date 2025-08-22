import React, { useMemo, useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, FlatList, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { computeSignals } from './signalEngine';
import { MOCK_SERIES } from './mockData';

export default function App() {
  const [months, setMonths] = useState('6');
  const [watchlist, setWatchlist] = useState([
    { symbol: 'TATAPOWER', name: 'Tata Power', customEntry: '', customTarget: '' },
    { symbol: 'HAL', name: 'Hindustan Aeronautics', customEntry: '', customTarget: '' },
    { symbol: 'RVNL', name: 'Rail Vikas Nigam', customEntry: '', customTarget: '' },
    { symbol: 'DCXINDIA', name: 'DCX Systems', customEntry: '', customTarget: '' },
  ]);

  const [live, setLive] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const out = {};
      for (const s of watchlist) {
        out[s.symbol] = MOCK_SERIES[s.symbol] || [];
      }
      setLive(out);
      setLoading(false);
    })();
  }, [watchlist]);

  const signals = useMemo(() => {
    return watchlist.map((s) => {
      const series = live[s.symbol] && live[s.symbol].length >= 60 ? live[s.symbol] : (MOCK_SERIES[s.symbol] || []);
      const result = computeSignals(series);
      return { ...s, ...result };
    });
  }, [watchlist, live]);

  const updateField = (symbol, field, value) => {
    setWatchlist((prev) => prev.map((x) => (x.symbol === symbol ? { ...x, [field]: value } : x)));
  };

  const renderItem = ({ item }) => {
    const { symbol, name, customEntry, customTarget, lastClose, action, entry, stop, target } = item;
    const finalEntry = customEntry !== '' ? customEntry : entry;
    const finalTarget = customTarget !== '' ? customTarget : target;
    const parsedEntry = typeof finalEntry === 'string' ? parseFloat(finalEntry) : finalEntry;
    const parsedTarget = typeof finalTarget === 'string' ? parseFloat(finalTarget) : finalTarget;
    const fmt = (n) => (typeof n === 'number' && isFinite(n) ? n.toFixed(2) : '—');

    return (
      <View style={styles.card}>
        <Text style={styles.title}>{name} <Text style={styles.symbol}>({symbol})</Text></Text>
        <Text style={styles.row}>Last Close: ₹{fmt(lastClose)}</Text>
        <Text style={[styles.badge, action === 'BUY' ? styles.buy : action === 'SELL' ? styles.sell : styles.hold]}>
          {action || 'NO SIGNAL'}
        </Text>

        <View style={styles.inline}>
          <View style={styles.inputWrap}>
            <Text style={styles.label}>Entry</Text>
            <TextInput
              value={finalEntry === undefined || finalEntry === null ? '' : String(finalEntry)}
              onChangeText={(v) => updateField(symbol, 'customEntry', v)}
              placeholder={entry ? String(entry) : ''}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={styles.inputWrap}>
            <Text style={styles.label}>Target</Text>
            <TextInput
              value={finalTarget === undefined || finalTarget === null ? '' : String(finalTarget)}
              onChangeText={(v) => updateField(symbol, 'customTarget', v)}
              placeholder={target ? String(target) : ''}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </View>

        <Text style={styles.row}>Stop-loss: ₹{fmt(stop)}</Text>
        <Text style={styles.row}>Timeframe: {months} months</Text>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            if (!isFinite(parsedEntry) || !isFinite(parsedTarget)) {
              Alert.alert('Missing', 'Please set valid Entry and Target.');
              return;
            }
            Alert.alert(
              'Trade Plan',
              `${name} (₹${fmt(lastClose)})

Action: ${action}
Entry: ₹${parsedEntry}
Target: ₹${parsedTarget}
Stop-loss: ₹${fmt(stop)}
Horizon: ${months} months`
            );
          }}
        >
          <Text style={styles.btnText}>Create Plan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.appTitle}>Buy/Sell Signal — MVP</Text>

      <View style={styles.monthsRow}>
        <Text style={styles.label}>Default Horizon (months)</Text>
        <TextInput
          value={months}
          onChangeText={setMonths}
          keyboardType="numeric"
          style={styles.input}
        />
      </View>

      {loading ? <ActivityIndicator size="large" color="#2c6bed" /> : (
        <FlatList
          data={signals}
          keyExtractor={(item) => item.symbol}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <Text style={styles.footer}>Note: Demo uses mock data. Plug an API for live prices.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1220', padding: 16 },
  appTitle: { color: 'white', fontSize: 22, fontWeight: '700', marginBottom: 12 },
  monthsRow: { marginBottom: 12 },
  label: { color: '#9fb0d9', fontSize: 12, marginBottom: 6 },
  card: { backgroundColor: '#121a2a', borderRadius: 16, padding: 14, marginBottom: 12, borderColor: '#233050', borderWidth: 1 },
  title: { color: 'white', fontSize: 16, fontWeight: '700' },
  symbol: { color: '#9fb0d9', fontSize: 12 },
  row: { color: '#d7e2ff', marginTop: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 8, fontWeight: '700', color: 'white' },
  buy: { backgroundColor: '#1f7a1f' },
  sell: { backgroundColor: '#8a1d1d' },
  hold: { backgroundColor: '#555' },
  inline: { flexDirection: 'row', gap: 10, marginTop: 10 },
  inputWrap: { flex: 1 },
  input: { backgroundColor: '#0e1626', borderColor: '#22314f', borderWidth: 1, color: 'white', padding: 10, borderRadius: 12 },
  btn: { backgroundColor: '#2c6bed', padding: 12, borderRadius: 12, marginTop: 12, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700' },
  footer: { color: '#8aa0d0', fontSize: 12, marginTop: 4, textAlign: 'center' },
});
