import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import {
  Image as ImageIcon,
  ImagePlus,
  ShieldCheck,
  Zap,
} from "lucide-react-native";

export const ProgressBar = ({ progress }) => (
  <View style={styles.progressWrapper}>
    <View style={styles.progressBg}>
      <View style={[styles.progressFill, { width: `${progress}%` }]} />
    </View>
    <Text style={styles.progressText}>{progress}% Orınlandı</Text>
  </View>
);

export const ImagePreview = ({ uri, placeholderText }) => (
  <View style={styles.previewBox}>
    {uri ? (
      <Image source={{ uri }} style={styles.fullImg} resizeMode="contain" />
    ) : (
      <View style={styles.placeholder}>
        <Zap size={40} color="#1e293b" />
        <Text style={styles.grayText}>{placeholderText}</Text>
      </View>
    )}
  </View>
);

export const StyledInput = ({ value, onChangeText, placeholder }) => (
  <TextInput
    style={styles.input}
    placeholder={placeholder}
    placeholderTextColor="#475569"
    secureTextEntry
    value={value}
    onChangeText={onChangeText}
  />
);

export const MainButton = ({ onPress, title, loading, color, icon: Icon }) => (
  <TouchableOpacity
    style={[
      styles.mainBtn,
      { backgroundColor: color },
      loading && { opacity: 0.8 },
    ]}
    onPress={onPress}
    disabled={loading}
  >
    {loading ? (
      <ActivityIndicator color="white" />
    ) : (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {Icon && <Icon size={20} color="white" />}
        <Text style={styles.btnText}>{title}</Text>
      </View>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  progressWrapper: { width: "100%", marginBottom: 20 },
  progressBg: {
    width: "100%",
    height: 12,
    backgroundColor: "#0f172a",
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  progressFill: { height: "100%", backgroundColor: "#22d3ee" },
  progressText: {
    color: "#22d3ee",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 5,
    textAlign: "right",
  },
  previewBox: {
    width: "100%",
    height: 280,
    backgroundColor: "#0f172a",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#1e293b",
    overflow: "hidden",
  },
  fullImg: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center" },
  grayText: {
    color: "#475569",
    marginTop: 10,
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    width: "100%",
    height: 65,
    backgroundColor: "#0f172a",
    borderRadius: 20,
    paddingHorizontal: 20,
    color: "white",
    fontSize: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  mainBtn: {
    width: "100%",
    height: 70,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
  btnText: {
    color: "white",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 1,
  },
});
