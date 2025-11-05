import React, { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  Button,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import styles from "./styles";

export default function PostsScreen() {
  const [comment, setComment] = useState("");
  const [posts, setPosts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(list);
    });
    return unsubscribe;
  }, []);

  const handleSubmit = async () => {
    if (!comment.trim()) return;
    try {
      if (editingId) {
        const postRef = doc(db, "posts", editingId);
        await updateDoc(postRef, { text: comment });
        setEditingId(null);
      } else {
        await addDoc(collection(db, "posts"), {
          text: comment,
          userId: user.uid,
          userEmail: user.email,
          createdAt: new Date(),
        });
      }
      setComment("");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    Alert.alert("Confirm delete", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "posts", id));
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  const handleEdit = (item) => {
    setComment(item.text);
    setEditingId(item.id);
  };

  return (
    <View style={[styles.container, { paddingTop: 50 }]}>
      <Text style={styles.title}>Posts</Text>

      <TextInput
        style={styles.input}
        placeholder="Write a comment..."
        placeholderTextColor="rgba(255,255,255,0.6)"
        value={comment}
        onChangeText={setComment}
      />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
        <Text style={styles.btnText}>{editingId ? "Update" : "Post"}</Text>
      </TouchableOpacity>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.1)",
              marginVertical: 6,
              borderRadius: 10,
              padding: 12,
              width: "100%",
            }}
          >
            <Text style={{ color: "#66fcf1", fontWeight: "600" }}>
              {item.userEmail}
            </Text>
            <Text style={{ color: "#fff", marginTop: 4 }}>{item.text}</Text>

            {item.userId === user?.uid && (
              <View style={{ flexDirection: "row", marginTop: 8 }}>
                <TouchableOpacity onPress={() => handleEdit(item)}>
                  <Text style={{ color: "#45a29e", marginRight: 15 }}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={{ color: "tomato" }}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Welcome to Posts!</Text>
        <Button title="Logout" onPress={() => signOut(auth)} />
      </View>
    </View>
  );
}
