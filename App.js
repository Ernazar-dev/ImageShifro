import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
  StatusBar,
  ScrollView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system/legacy";
import {
  ShieldCheck,
  Grid3x3,
  Unlock,
  Trash2,
  Download,
  ImagePlus,
  HardDrive,
  Lock,
  FolderOpen,
} from "lucide-react-native";

import { ImageService } from "./src/services/ImageService";
import { StorageService } from "./src/services/StorageService";
import {
  ImagePreview,
  StyledInput,
  MainButton,
  ProgressBar,
} from "./src/components/UIComponents";

const { width } = Dimensions.get("window");

// ─── RANG PALITASI ───────────────────────────────────────
const C = {
  bg: "#03080F",
  surface: "#071220",
  card: "#0A1929",
  border: "#112240",
  accent: "#0EA5E9",
  accentDim: "#0369A1",
  accentGlow: "#38BDF8",
  success: "#10B981",
  danger: "#EF4444",
  textPri: "#E2EEF9",
  textSec: "#64899E",
  textMut: "#2D4A5E",
  white: "#FFFFFF",
};

export default function App() {
  const [activeTab, setActiveTab] = useState("encrypt");
  const [image, setImage] = useState(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [vaultFiles, setVaultFiles] = useState([]);
  const [vaultSize, setVaultSize] = useState("0.00");

  useEffect(() => {
    loadVault();
  }, []);

  const loadVault = useCallback(async () => {
    const files = await StorageService.getAll();
    setVaultFiles(files);
    const size = await StorageService.getVaultSize();
    setVaultSize(size);
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Ruxsat kerek", "Galereya ruxsatın beriń.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleEncrypt = async () => {
    if (!image || !password)
      return Alert.alert("Diqqat", "Súwret hám paroldi kirgiziń!");
    if (password.length < 4)
      return Alert.alert("Diqqat", "Parol keminde 4 belgiden ibarat bolsın.");

    setLoading(true);
    setProgress(0);
    try {
      const b64 = await ImageService.process(image, password, setProgress);
      await StorageService.saveToVault(b64, `VAULT_${Date.now()}.png`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("✅ Shifrlandı", "Súwret qáwipsiz vaultqa saqlandı.");
      setImage(null);
      setPassword("");
      loadVault();
    } catch (e) {
      Alert.alert("Qate", e.message || "Shifrlawda qáte.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleDecrypt = async () => {
    if (!image || !password)
      return Alert.alert("Dıqqat", "Súwret hám paroldi kirgiziń!");

    setLoading(true);
    setProgress(0);
    try {
      const b64 = await ImageService.process(image, password, setProgress);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("✅ Deshifrlandi", "Qayerga saqlaysiz?", [
        {
          text: "📷 Galereya",
          onPress: async () => {
            try {
              await StorageService.saveToGallery(
                b64,
                `DECODED_${Date.now()}.png`,
              );
              Alert.alert("Saqlandi", "Súwret galereyaga saqlandı.");
            } catch (err) {
              Alert.alert("Qate", err.message);
            }
          },
        },
        {
          text: "↗️ Jiberiw",
          onPress: async () => {
            const p = await StorageService.saveToVault(
              b64,
              `TEMP_${Date.now()}.png`,
            );
            await Sharing.shareAsync(p);
          },
        },
        { text: "Biykar", style: "cancel" },
      ]);
      setImage(null);
      setPassword("");
    } catch (e) {
      Alert.alert("Qate", "Parol naduris yaki fayl buzılgan.\n" + e.message);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleSaveToGallery = (item) => {
    Alert.alert("Galereyaga saqlaw", "Shifrlangan halda saqlanadı.", [
      { text: "Biykar", style: "cancel" },
      {
        text: "💾 Saqlaw",
        onPress: async () => {
          try {
            const base64 = await FileSystem.readAsStringAsync(item.uri, {
              encoding: FileSystem.EncodingType.Base64,
            });
            await StorageService.saveToGallery(base64, item.name);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("✅ Saqlandi", "Galereyaǵa saqlandı.");
          } catch (e) {
            Alert.alert("Qate", e.message);
          }
        },
      },
    ]);
  };

  const handleDelete = (item) => {
    Alert.alert("Óshiriw", `"${item.name}" óshirilsin be??`, [
      { text: "Biykar", style: "cancel" },
      {
        text: "Óshiriw",
        style: "destructive",
        onPress: async () => {
          await StorageService.delete(item.uri);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          loadVault();
        },
      },
    ]);
  };

  // ─── TABS ────────────────────────────────────────────────
  const TABS = [
    { key: "encrypt", label: "Shifrlaw", Icon: Lock },
    { key: "gallery", label: "Vault", Icon: Grid3x3 },
    { key: "decrypt", label: "Deshifrlaw", Icon: Unlock },
  ];

  // ─── ENCRYPT ─────────────────────────────────────────────
  const renderEncrypt = () => (
    <ScrollView
      style={s.tabContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={s.sectionHeader}>
        <ShieldCheck size={16} color={C.accent} />
        <Text style={s.sectionTitle}>Súwretti shifrlaw</Text>
      </View>

      <ImagePreview
        uri={image}
        placeholderText="Shifrlanatuģın súwretti tańlań."
      />
      {loading && <ProgressBar progress={progress} />}

      <StyledInput
        value={password}
        onChangeText={setPassword}
        placeholder="Shifrlaw gilti..."
      />

      <TouchableOpacity style={s.picker} onPress={pickImage}>
        <ImagePlus color={C.accent} size={18} />
        <Text style={s.pickerText}>GALEREYADAN TAŃLAW</Text>
      </TouchableOpacity>

      <MainButton
        title="SHIFRLAW"
        onPress={handleEncrypt}
        loading={loading}
        color={C.accentDim}
        icon={ShieldCheck}
      />

      <View style={s.infoBox}>
        <Text style={s.infoText}>
          🔒 Shifrlangan súwret tek usı qosımsha arqalı ashıladı.
        </Text>
      </View>
    </ScrollView>
  );

  // ─── VAULT ───────────────────────────────────────────────
  const renderGallery = () => (
    <View style={{ flex: 1 }}>
      <View style={s.vaultHeader}>
        <View style={s.vaultInfo}>
          <HardDrive size={13} color={C.textSec} />
          <Text style={s.vaultText}>
            {vaultFiles.length} fayl · {vaultSize} MB
          </Text>
        </View>
      </View>

      <FlatList
        data={vaultFiles}
        numColumns={3}
        keyExtractor={(item) => item.uri}
        contentContainerStyle={{ padding: 12 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={s.gridItem}>
            <Image source={{ uri: item.uri }} style={s.thumb} />
            <View style={s.gridOverlay} />
            <View style={s.gridActions}>
              <TouchableOpacity
                style={s.gridBtn}
                onPress={() => handleSaveToGallery(item)}
              >
                <Download size={15} color={C.accentGlow} />
              </TouchableOpacity>
              <TouchableOpacity
                style={s.gridBtn}
                onPress={() => handleDelete(item)}
              >
                <Trash2 size={15} color={C.danger} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <FolderOpen size={48} color={C.textMut} />
            <Text style={s.emptyText}>Vault bos</Text>
            <Text style={s.emptySubText}>
             Shifrlangan súwretler usi jerde saqlanadi.
            </Text>
          </View>
        }
      />
    </View>
  );

  // ─── DECRYPT ─────────────────────────────────────────────
  const renderDecrypt = () => (
    <ScrollView
      style={s.tabContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={s.sectionHeader}>
        <Unlock size={16} color={C.success} />
        <Text style={[s.sectionTitle, { color: C.success }]}>
          Súwretti ashıw
        </Text>
      </View>

      <ImagePreview uri={image} placeholderText="Shifrlangan súwretti tańlań." />
      {loading && <ProgressBar progress={progress} />}

      <StyledInput
        value={password}
        onChangeText={setPassword}
        placeholder="Ashıw paroli ..."
      />

      <TouchableOpacity style={s.picker} onPress={pickImage}>
        <ImagePlus color={C.accent} size={18} />
        <Text style={s.pickerText}>SHIFRLANGAN FAYLDÍ TAŃLAW.</Text>
      </TouchableOpacity>

      <MainButton
        title="DESHIFRLAW"
        onPress={handleDecrypt}
        loading={loading}
        color="#065F46"
        icon={Unlock}
      />

      <View style={s.infoBox}>
        <Text style={s.infoText}>
          💡 Vault'tan shifrlangan súwretti tańlań hám duris paroldi kirgiziń.
        </Text>
      </View>
    </ScrollView>
  );

  // ─── MAIN ────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* HEADER */}
      <View style={s.header}>
        <View style={s.logoRow}>
          <View style={s.logoDot} />
          <Text style={s.logoText}>
            Sultan<Text style={s.logoAccent}>IP</Text>
          </Text>
        </View>
        <Text style={s.logoSub}>Image Encryption</Text>
      </View>

      {/* TAB BAR */}
      <View style={s.tabBar}>
        {TABS.map(({ key, label, Icon }) => {
          const active = activeTab === key;
          return (
            <TouchableOpacity
              key={key}
              style={[s.tabItem, active && s.tabItemActive]}
              onPress={() => {
                setActiveTab(key);
                setImage(null);
                setPassword("");
              }}
              activeOpacity={0.7}
            >
              <Icon size={17} color={active ? C.white : C.textSec} />
              <Text style={[s.tabLabel, active && s.tabLabelActive]}>
                {label}
              </Text>
              {active && <View style={s.tabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* CONTENT */}
      <View style={{ flex: 1 }}>
        {activeTab === "encrypt" && renderEncrypt()}
        {activeTab === "gallery" && renderGallery()}
        {activeTab === "decrypt" && renderDecrypt()}
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ──────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.accent,
    shadowColor: C.accent,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    color: C.textPri,
    letterSpacing: 1.5,
  },
  logoAccent: { color: C.accent },
  logoSub: { fontSize: 11, color: C.textSec, letterSpacing: 2, marginTop: 2 },

  // Tab Bar
  tabBar: {
    flexDirection: "row",
    backgroundColor: C.surface,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 6,
    borderRadius: 10,
    position: "relative",
  },
  tabItemActive: { backgroundColor: C.accentDim },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: C.textSec,
    letterSpacing: 0.5,
  },
  tabLabelActive: { color: C.white },
  tabIndicator: {
    position: "absolute",
    bottom: -1,
    left: "25%",
    right: "25%",
    height: 2,
    borderRadius: 1,
    backgroundColor: C.accentGlow,
  },

  // Content
  tabContent: { flex: 1, paddingHorizontal: 20, paddingTop: 4 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: C.accent,
    letterSpacing: 1,
  },

  // Picker
  picker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.border,
    borderStyle: "dashed",
    backgroundColor: C.surface,
    marginBottom: 16,
  },
  pickerText: {
    color: C.accent,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1,
  },

  // Info box
  infoBox: {
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
    marginTop: 12,
    marginBottom: 24,
  },
  infoText: {
    color: C.textSec,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },

  // Vault
  vaultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  vaultInfo: { flexDirection: "row", alignItems: "center", gap: 6 },
  vaultText: { color: C.textSec, fontSize: 12, fontWeight: "600" },

  // Grid
  gridItem: {
    width: (width - 48) / 3,
    height: 110,
    margin: 4,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  thumb: { width: "100%", height: "100%" },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(3,8,15,0.45)",
  },
  gridActions: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "rgba(7,18,32,0.92)",
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  gridBtn: { padding: 2 },

  // Empty
  emptyBox: { alignItems: "center", marginTop: 80, gap: 10 },
  emptyText: { color: C.textSec, fontSize: 16, fontWeight: "700" },
  emptySubText: { color: C.textMut, fontSize: 12 },
});
