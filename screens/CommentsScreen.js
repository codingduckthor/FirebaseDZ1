import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import styles from "./styles";

export default function CommentsScreen({ route }) {
  const { postId } = route.params;
  const user = auth.currentUser;
  const postRef = doc(db, "posts", postId);

  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const loadComments = async () => {
      const snap = await getDoc(postRef);
      if (snap.exists()) setComments(snap.data().comments || []);
    };
    loadComments();
  }, []);

  const handleAddComment = async () => {
    if (!text.trim()) return;
    const newComment = {
      userId: user.uid,
      email: user.email,
      text,
      createdAt: new Date().toISOString(),
    };
    await updateDoc(postRef, { comments: arrayUnion(newComment) });
    setComments((prev) => [...prev, newComment]);
    setText("");
  };

  const handleDeleteComment = async (comment) => {
    await updateDoc(postRef, { comments: arrayRemove(comment) });
    setComments((prev) => prev.filter((c) => c !== comment));
  };

  const handleEditComment = async () => {
    if (!editing) return;
    const updated = { ...editing, text };
    await updateDoc(postRef, {
      comments: arrayRemove(editing),
    });
    await updateDoc(postRef, {
      comments: arrayUnion(updated),
    });
    setComments((prev) => prev.map((c) => (c === editing ? updated : c)));
    setEditing(null);
    setText("");
  };

  return (
    <View style={[styles.container, { paddingTop: 50 }]}>
      <Text style={styles.title}>Comments</Text>

      <TextInput
        style={styles.input}
        placeholder="Write a comment..."
        placeholderTextColor="rgba(255,255,255,0.6)"
        value={text}
        onChangeText={setText}
      />

      <TouchableOpacity
        style={styles.btn}
        onPress={editing ? handleEditComment : handleAddComment}
      >
        <Text style={styles.btnText}>{editing ? "Update" : "Add"}</Text>
      </TouchableOpacity>

      <FlatList
        data={comments}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.1)",
              marginVertical: 6,
              borderRadius: 10,
              padding: 12,
              width: "90%",
            }}
          >
            <Text style={{ color: "#66fcf1", fontWeight: "600" }}>
              {item.email}
            </Text>
            <Text style={{ color: "#fff", marginTop: 4 }}>{item.text}</Text>

            {item.userId === user.uid && (
              <View style={{ flexDirection: "row", marginTop: 8 }}>
                <TouchableOpacity
                  onPress={() => {
                    setEditing(item);
                    setText(item.text);
                  }}
                >
                  <Text style={{ color: "#45a29e", marginRight: 15 }}>
                    Edit
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleDeleteComment(item)}>
                  <Text style={{ color: "tomato" }}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}
