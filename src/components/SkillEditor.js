import { Feather, Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { getErrorMessage } from "../services/api";
import { matchingService, skillGapService } from "../services/endpoints";
import { logError } from "../services/logger";
import { invalidateSkillBridge, titleCase } from "../services/useSkillBridge";

const norm = (s) => String(s || "").trim().toLowerCase();

// The "Edit my skills" pill that opens the editor. The server only accepts
// edits once the analysis is completed (409 otherwise), so pass the gap's
// `status` and the button explains instead of opening the editor.
export function EditSkillsButton({ onPress, status }) {
  const handlePress = () => {
    if (status && status !== "completed") {
      Alert.alert(
        "Skills can't be edited yet",
        status === "failed"
          ? "Your skill analysis failed, so its skills can't be edited. Run the analysis again from the Skills tab."
          : "Your skill analysis is still being processed. You can edit your skills once it is complete.",
      );
      return;
    }
    onPress();
  };

  return (
    <TouchableOpacity style={styles.editSkillsBtn} activeOpacity={0.85} onPress={handlePress}>
      <Feather name="edit-2" size={14} color="#731F94" />
      <Text style={styles.editSkillsText}>Edit my skills</Text>
    </TouchableOpacity>
  );
}

// Bottom-sheet editor for the skills read from the CV
// (PUT /api/v1/skill-gaps/{id}/skills). The server accepts up to 100 skills of
// up to 100 characters and recalculates the skills to develop on save.
//
//   gapId     the skill gap to update
//   skills    its current skills (the list being edited starts from this)
//   onClose   called to dismiss the sheet
//   onSaved   called after a successful save (refresh your data here)
export default function SkillEditor({ visible, gapId, skills, onClose, onSaved }) {
  // A Modal does not render its children while hidden, so the sheet below
  // mounts fresh each time it opens and starts from the latest saved list.
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <EditorSheet gapId={gapId} skills={skills} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function EditorSheet({ gapId, skills, onClose, onSaved }) {
  const [draft, setDraft] = useState(() => [...(skills || [])]);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);

  const addSkill = () => {
    const skill = newSkill.trim().toLowerCase().slice(0, 100);
    if (!skill) return;
    if (draft.some((s) => norm(s) === skill)) {
      setNewSkill("");
      return;
    }
    if (draft.length >= 100) {
      Alert.alert("Too many skills", "You can keep up to 100 skills.");
      return;
    }
    setDraft([...draft, skill]);
    setNewSkill("");
  };

  const removeSkill = (skill) => setDraft((prev) => prev.filter((s) => s !== skill));

  const save = async () => {
    if (draft.length === 0) {
      Alert.alert("Add your skills", "Keep at least one skill.");
      return;
    }
    const current = skills || [];
    const unchanged =
      draft.length === current.length && draft.every((s, i) => s === current[i]);
    if (unchanged) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      await skillGapService.updateSkills(gapId, draft);

      // Job match scores are saved on the server and only change when they are
      // regenerated, so recompute them from the new skills. The skills are
      // already saved by now, so a failure here (for example no jobs to match
      // yet) must not turn into a failed save.
      try {
        await matchingService.generate();
      } catch (matchErr) {
        logError("skill-editor", "regenerate job matches", matchErr);
      }

      onClose();
      invalidateSkillBridge();
      await onSaved?.();
    } catch (err) {
      logError("skill-editor", "save", err);
      if (err?.response?.status === 401) return; // root layout redirects to login
      Alert.alert("Couldn't save your skills", getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Edit my skills</Text>
            <TouchableOpacity onPress={onClose} disabled={saving} hitSlop={10}>
              <Ionicons name="close" size={22} color="#5B4E5A" />
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>
            Remove anything that is wrong and add what we missed. Your skill gaps are
            recalculated, and your job matches refreshed, when you save.
          </Text>

          <View style={styles.addRow}>
            <TextInput
              style={styles.input}
              value={newSkill}
              onChangeText={setNewSkill}
              placeholder="Add a skill, e.g. React"
              placeholderTextColor="#A89CAE"
              maxLength={100}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={addSkill}
              editable={!saving}
            />
            <TouchableOpacity
              style={[styles.addBtn, !newSkill.trim() && { opacity: 0.5 }]}
              onPress={addSkill}
              disabled={!newSkill.trim() || saving}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.chipScroll}
            contentContainerStyle={styles.chipWrap}
            keyboardShouldPersistTaps="handled"
          >
            {draft.length === 0 ? (
              <Text style={styles.emptyText}>No skills yet. Add one above.</Text>
            ) : (
              draft.map((skill) => (
                <View key={skill} style={styles.chip}>
                  <Text style={styles.chipText}>{titleCase(skill)}</Text>
                  <TouchableOpacity
                    onPress={() => removeSkill(skill)}
                    disabled={saving}
                    hitSlop={8}
                  >
                    <Ionicons name="close-circle" size={16} color="#731F94" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            activeOpacity={0.88}
            onPress={save}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveText}>Save skills</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  editSkillsBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "#F5EEFC",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 14,
  },
  editSkillsText: { fontSize: 12, fontWeight: "700", color: "#731F94" },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(28, 16, 27, 0.45)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  title: { fontSize: 16, fontWeight: "800", color: "#131B2A" },
  hint: { fontSize: 12, lineHeight: 17, color: "#7B6F84", marginBottom: 14 },
  addRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6D7F6",
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#131B2A",
    backgroundColor: "#FAF8FC",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#731F94",
    alignItems: "center",
    justifyContent: "center",
  },
  chipScroll: { flexGrow: 0, maxHeight: 280, marginBottom: 16 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F5EEFC",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  chipText: { fontSize: 12, fontWeight: "700", color: "#731F94" },
  emptyText: { fontSize: 12, color: "#7B6F84", lineHeight: 17 },
  saveBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: "#731F94",
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { fontSize: 15, fontWeight: "800", color: "#FFFFFF" },
});
