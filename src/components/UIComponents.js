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
import { Zap } from "lucide-react-native";

// ─── RANG PALITASI ───────────────────────────────────────
const C = {
  bg: "#03080F",
  surface: "#071220",
  card: "#0A1929",
  border: "#112240",
  accent: "#0EA5E9",
  accentGlow: "#38BDF8",
  textPri: "#E2EEF9",
  textSec: "#64899E",
  textMut: "#2D4A5E",
  white: "#FFFFFF",
};

// ─── PROGRESS BAR ────────────────────────────────────────
export const ProgressBar = ({ progress }) => (
  <View style={s.progressWrap}>
    <View style={s.progressBg}>
      <View style={[s.progressFill, { width: `${progress}%` }]} />
    </View>
    <Text style={s.progressText}>{progress}%</Text>
  </View>
);

// ─── IMAGE PREVIEW ───────────────────────────────────────
export const ImagePreview = ({ uri, placeholderText }) => (
  <View style={s.previewBox}>
    {uri ? (
      <Image source={{ uri }} style={s.previewImg} resizeMode="contain" />
    ) : (
      <View style={s.placeholder}>
        <View style={s.placeholderIcon}>
          <Zap size={28} color={C.textMut} />
        </View>
        <Text style={s.placeholderText}>{placeholderText}</Text>
      </View>
    )}
    {/* Corner accents */}
    <View style={[s.corner, s.cornerTL]} />
    <View style={[s.corner, s.cornerTR]} />
    <View style={[s.corner, s.cornerBL]} />
    <View style={[s.corner, s.cornerBR]} />
  </View>
);

// ─── INPUT ───────────────────────────────────────────────
export const StyledInput = ({ value, onChangeText, placeholder }) => (
  <View style={s.inputWrap}>
    <View style={s.inputDot} />
    <TextInput
      style={s.input}
      placeholder={placeholder}
      placeholderTextColor={C.textMut}
      secureTextEntry
      value={value}
      onChangeText={onChangeText}
      selectionColor={C.accent}
    />
  </View>
);

// ─── BUTTON ──────────────────────────────────────────────
export const MainButton = ({ onPress, title, loading, color, icon: Icon }) => (
  <TouchableOpacity
    style={[s.btn, { backgroundColor: color }, loading && s.btnDisabled]}
    onPress={onPress}
    disabled={loading}
    activeOpacity={0.8}
  >
    {loading ? (
      <View style={s.btnInner}>
        <ActivityIndicator color={C.white} size="small" />
        <Text style={s.btnText}>Processte...</Text>
      </View>
    ) : (
      <View style={s.btnInner}>
        {Icon && <Icon size={18} color={C.white} />}
        <Text style={s.btnText}>{title}</Text>
      </View>
    )}
    {/* Glow line on top */}
    <View style={s.btnGlow} />
  </TouchableOpacity>
);

// ─── STYLES ──────────────────────────────────────────────
const s = StyleSheet.create({
  // Progress
  progressWrap: { marginBottom: 16 },
  progressBg: {
    height: 4,
    backgroundColor: C.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: C.accent,
  },
  progressText: {
    color: C.accent,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "right",
    marginTop: 4,
    letterSpacing: 0.5,
  },

  // Preview
  previewBox: {
    width: "100%",
    height: 240,
    backgroundColor: C.surface,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
    position: "relative",
  },
  previewImg: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center", gap: 10 },
  placeholderIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: { color: C.textMut, fontSize: 13, fontWeight: "500" },

  // Corner accents
  corner: {
    position: "absolute",
    width: 14,
    height: 14,
    borderColor: C.accent,
    opacity: 0.5,
  },
  cornerTL: {
    top: 8,
    left: 8,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 8,
    right: 8,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 8,
    left: 8,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 8,
    right: 8,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 4,
  },

  // Input
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 14,
    paddingHorizontal: 16,
    height: 54,
  },
  inputDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.accent,
    marginRight: 12,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    color: C.textPri,
    fontSize: 16,
    fontWeight: "500",
  },

  // Button
  btn: {
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
    overflow: "hidden",
    position: "relative",
    shadowColor: C.accent,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  btnDisabled: { opacity: 0.7 },
  btnInner: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: {
    color: C.white,
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1.5,
  },
  btnGlow: {
    position: "absolute",
    top: 0,
    left: "15%",
    right: "15%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
});
