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
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import {
  ShieldAlert,
  LayoutGrid,
  Unlock,
  Trash2,
  Download,
  ImagePlus,
  HardDrive,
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
    // Galereya ruxsatini so'rash
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Ruxsat kerak", "Galereya ruxsatini bering.");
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
    if (!image || !password) {
      return Alert.alert("Diqqat", "Rasm va parolni kiriting!");
    }
    if (password.length < 4) {
      return Alert.alert(
        "Diqqat",
        "Parol kamida 4 ta belgidan iborat bo'lsin.",
      );
    }

    setLoading(true);
    setProgress(0);

    try {
      const b64 = await ImageService.process(image, password, setProgress);

      // Shifrlangan rasm faqat ichki vault'ga saqlanadi (gallereyaga EMAS)
      await StorageService.saveToVault(b64, `VAULT_${Date.now()}.png`);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "✅ Shifrlandi",
        "Rasm ilovaning ichki xavfsiz vault'iga saqlandi.\nGalereyaga ko'rinmaydi — bu xavfsiz!",
        [{ text: "OK" }],
      );

      setImage(null);
      setPassword("");
      loadVault();
    } catch (e) {
      console.error("Shifrlash xatosi:", e);
      Alert.alert("Xato", e.message || "Shifrlashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleDecrypt = async () => {
    if (!image || !password) {
      return Alert.alert("Diqqat", "Shifrlangan rasm va parolni kiriting!");
    }

    setLoading(true);
    setProgress(0);

    try {
      const b64 = await ImageService.process(image, password, setProgress);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Foydalanuvchiga tanlov beramiz: gallereyaga saqlash yoki ulashish
      Alert.alert("✅ Deshifrlandi", "Rasmni qaerga saqlaysiz?", [
        {
          text: "📷 Galereya",
          onPress: async () => {
            try {
              await StorageService.saveToGallery(
                b64,
                `DECODED_${Date.now()}.png`,
              );
              Alert.alert(
                "Saqlandi",
                "Rasm telefoningiz gallereyasiga saqlandi.",
              );
            } catch (err) {
              Alert.alert("Xato", err.message);
            }
          },
        },
        {
          text: "↗️ Ulashish",
          onPress: async () => {
            const tempPath = await StorageService.saveToVault(
              b64,
              `TEMP_${Date.now()}.png`,
            );
            await Sharing.shareAsync(tempPath);
          },
        },
        { text: "Bekor qilish", style: "cancel" },
      ]);

      setImage(null);
      setPassword("");
    } catch (e) {
      console.error("Deshifrlash xatosi:", e);
      Alert.alert(
        "Xato",
        "Deshifrlashda xatolik. Parol noto'g'ri bo'lishi mumkin.\n\nDetal: " +
          e.message,
      );
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  // Vault'dagi shifrlangan rasmni gallereyaga saqlash
  const handleSaveToGallery = async (item) => {
    Alert.alert(
      "Gallereyaga saqlash",
      "Bu rasm shifrlangan holda gallereyangizga saqlanadi.\nDeshifrlash uchun keyinchalik bu ilovaga qaytaring.",
      [
        { text: "Bekor", style: "cancel" },
        {
          text: "💾 Saqlash",
          onPress: async () => {
            try {
              const base64 = await FileSystem.readAsStringAsync(item.uri, {
                encoding: FileSystem.EncodingType.Base64,
              });
              await StorageService.saveToGallery(base64, item.name);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
              Alert.alert(
                "✅ Saqlandi",
                "Shifrlangan rasm gallereyaga saqlandi.",
              );
            } catch (e) {
              Alert.alert("Xato", e.message);
            }
          },
        },
      ],
    );
  };

  const handleDelete = (item) => {
    Alert.alert(
      "O'chirish",
      `"${item.name}" faylini o'chirishni tasdiqlaysizmi?`,
      [
        { text: "Bekor", style: "cancel" },
        {
          text: "O'chirish",
          style: "destructive",
          onPress: async () => {
            await StorageService.delete(item.uri);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            loadVault();
          },
        },
      ],
    );
  };

  // ─── ENCRYPT TAB ────────────────────────────────────────────
  const renderEncrypt = () => (
    <ScrollView style={styles.tabContent} keyboardShouldPersistTaps="handled">
      <ImagePreview
        uri={image}
        placeholderText="Shifrlanadigan rasmni tanlang"
      />
      {loading && <ProgressBar progress={progress} />}
      <StyledInput
        value={password}
        onChangeText={setPassword}
        placeholder="Shifrlash kalitini kiriting..."
      />
      <TouchableOpacity style={styles.picker} onPress={pickImage}>
        <ImagePlus color="#22d3ee" size={20} />
        <Text style={styles.pickerText}>GALEREYADAN TANLASH</Text>
      </TouchableOpacity>
      <MainButton
        title="SHIFRLASH"
        onPress={handleEncrypt}
        loading={loading}
        color="#6366f1"
        icon={ShieldAlert}
      />
      <Text style={styles.hint}>
        🔒 Shifrlangan rasm gallereyada ko'rinmaydi. Faqat bu ilova orqali
        ochiladi.
      </Text>
    </ScrollView>
  );

  // ─── VAULT (GALLERY) TAB ─────────────────────────────────────
  const renderGallery = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.vaultHeader}>
        <HardDrive size={14} color="#475569" />
        <Text style={styles.vaultInfo}>
          {vaultFiles.length} ta fayl · {vaultSize} MB
        </Text>
      </View>
      <FlatList
        data={vaultFiles}
        numColumns={3}
        keyExtractor={(item) => item.uri}
        contentContainerStyle={{ padding: 10 }}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <Image source={{ uri: item.uri }} style={styles.thumb} />
            <View style={styles.gridActions}>
              <TouchableOpacity onPress={() => handleSaveToGallery(item)}>
                <Download size={18} color="#22d3ee" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item)}>
                <Trash2 size={18} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>🔐 Vault bo'sh</Text>
            <Text style={styles.emptySubText}>
              Shifrlangan rasmlar shu yerda saqlanadi
            </Text>
          </View>
        }
      />
    </View>
  );

  // ─── DECRYPT TAB ─────────────────────────────────────────────
  const renderDecrypt = () => (
    <ScrollView style={styles.tabContent} keyboardShouldPersistTaps="handled">
      <ImagePreview uri={image} placeholderText="Shifrlangan rasmni tanlang" />
      {loading && <ProgressBar progress={progress} />}
      <StyledInput
        value={password}
        onChangeText={setPassword}
        placeholder="Ochish parolini kiriting..."
      />
      <TouchableOpacity style={styles.picker} onPress={pickImage}>
        <ImagePlus color="#22d3ee" size={20} />
        <Text style={styles.pickerText}>SHIFRLANGAN FAYLNI TANLASH</Text>
      </TouchableOpacity>
      <MainButton
        title="DESHIFRLASH"
        onPress={handleDecrypt}
        loading={loading}
        color="#059669"
        icon={Unlock}
      />
      <Text style={styles.hint}>
        💡 Gallereyangizdan shifrlangan rasmni tanlang, keyin to'g'ri parolni
        kiriting.
      </Text>
    </ScrollView>
  );

  // ─── MAIN RENDER ─────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      <Text style={styles.logo}>
        Sultan<Text style={{ color: "#22d3ee" }}>IP</Text>
      </Text>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: "encrypt", label: "Shifrlash", Icon: ShieldAlert },
          { key: "gallery", label: "Vault", Icon: LayoutGrid },
          { key: "decrypt", label: "Ochish", Icon: Unlock },
        ].map(({ key, label, Icon }) => (
          <TouchableOpacity
            key={key}
            style={[styles.tab, activeTab === key && styles.activeTab]}
            onPress={() => {
              setActiveTab(key);
              setImage(null);
              setPassword("");
            }}
          >
            <Icon color={activeTab === key ? "white" : "#475569"} size={18} />
            <Text
              style={[styles.tabText, activeTab === key && { color: "white" }]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <View style={{ flex: 1 }}>
        {activeTab === "encrypt" && renderEncrypt()}
        {activeTab === "gallery" && renderGallery()}
        {activeTab === "decrypt" && renderDecrypt()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617" },
  logo: {
    fontSize: 28,
    fontWeight: "900",
    color: "white",
    textAlign: "center",
    marginTop: 50,
    marginBottom: 20,
    letterSpacing: 2,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#0f172a",
    padding: 6,
    borderRadius: 25,
    marginHorizontal: 20,
    marginBottom: 5,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    borderRadius: 20,
  },
  activeTab: { backgroundColor: "#6366f1" },
  tabText: { color: "#475569", fontWeight: "bold", fontSize: 11 },
  tabContent: { flex: 1, padding: 25 },
  picker: {
    width: "100%",
    height: 55,
    borderRadius: 18,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#22d3ee",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  pickerText: { color: "#22d3ee", fontWeight: "bold", fontSize: 13 },
  hint: {
    color: "#475569",
    fontSize: 12,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 18,
  },
  // Vault grid
  vaultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 2,
  },
  vaultInfo: { color: "#475569", fontSize: 12 },
  gridItem: {
    width: (width - 40) / 3,
    height: 120,
    margin: 5,
    backgroundColor: "#0f172a",
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  thumb: { width: "100%", height: "100%", opacity: 0.5 },
  gridActions: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingVertical: 8,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 100,
  },
  emptyText: { color: "#475569", fontSize: 16, fontWeight: "bold" },
  emptySubText: { color: "#334155", fontSize: 12, marginTop: 8 },
});
