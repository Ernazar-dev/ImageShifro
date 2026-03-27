import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { ShieldAlert, LayoutGrid, Unlock } from 'lucide-react-native';

export const TabNavigation = ({ activeTab, setActiveTab }) => (
  <View style={styles.tabContainer}>
    <TouchableOpacity 
      style={[styles.tab, activeTab === 'encrypt' && styles.activeTab]} 
      onPress={() => setActiveTab('encrypt')}
    >
      <ShieldAlert color={activeTab === 'encrypt' ? 'white' : '#475569'} size={20} />
      <Text style={[styles.tabText, activeTab === 'encrypt' && styles.activeTabText]}>Shifrlash</Text>
    </TouchableOpacity>

    <TouchableOpacity 
      style={[styles.tab, activeTab === 'gallery' && styles.activeTab]} 
      onPress={() => setActiveTab('gallery')}
    >
      <LayoutGrid color={activeTab === 'gallery' ? 'white' : '#475569'} size={20} />
      <Text style={[styles.tabText, activeTab === 'gallery' && styles.activeTabText]}>Vault</Text>
    </TouchableOpacity>

    <TouchableOpacity 
      style={[styles.tab, activeTab === 'decrypt' && styles.activeTab]} 
      onPress={() => setActiveTab('decrypt')}
    >
      <Unlock color={activeTab === 'decrypt' ? 'white' : '#475569'} size={20} />
      <Text style={[styles.tabText, activeTab === 'decrypt' && styles.activeTabText]}>Ochish</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  tabContainer: { flexDirection: 'row', backgroundColor: '#0f172a', padding: 8, borderRadius: 20, marginHorizontal: 20, marginBottom: 20 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 8, borderRadius: 15 },
  activeTab: { backgroundColor: '#6366f1' },
  tabText: { color: '#475569', fontWeight: 'bold', fontSize: 12 },
  activeTabText: { color: 'white' }
});