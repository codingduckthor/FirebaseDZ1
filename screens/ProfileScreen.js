import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { auth, db } from "../firebaseConfig";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import styles from "./styles";

export default function ProfileScreen() {
  const user = auth.currentUser;
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");

  const userRef = doc(db, "users", user.uid);

  useEffect(() => {
    const fetchProfile = async () => {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        setDisplayName(data.displayName || "");
        setBio(data.bio || "");
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    try {
      await setDoc(userRef, { displayName, bio, email }, { merge: true });
      setMessage("✅ Profile saved!");
    } catch (e) {
      console.error(e);
      setMessage("❌ Error saving profile");
    }
  };

  const handleDelete = async () => {
    Alert.alert("Delete Profile", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(userRef);
            setDisplayName("");
            setBio("");
            setMessage("🗑️ Profile deleted");
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: 50 }]}>
      <Text style={styles.title}>Profile</Text>

      <TextInput
        style={styles.input}
        placeholder="Display Name"
        placeholderTextColor="rgba(255,255,255,0.6)"
        value={displayName}
        onChangeText={setDisplayName}
      />

      <TextInput
        style={styles.input}
        placeholder="Bio"
        placeholderTextColor="rgba(255,255,255,0.6)"
        value={bio}
        onChangeText={setBio}
      />

      <Text style={{ color: "#66fcf1", marginBottom: 10 }}>Email: {email}</Text>

      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>Save</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "tomato" }]}
        onPress={handleDelete}
      >
        <Text style={styles.btnText}>Delete Profile</Text>
      </TouchableOpacity>

      <Text style={styles.message}>{message}</Text>
    </View>
  );
}
