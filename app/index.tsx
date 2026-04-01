import { useEffect, useState } from "react";
import { View, FlatList, Alert } from "react-native";
import { Button, Card, Text, TextInput } from "react-native-paper";
import * as SQLite from "expo-sqlite";

type Item = {
  id: number;
  name: string;
  price: string;
};

type FormData = {
  id: number | null;
  name: string;
  price: string;
};

const db = SQLite.openDatabaseSync("shopping.db", {
  useNewConnection: true,
});

export default function ShoppingList() {
  const [items, setItems] = useState<Item[]>([]);
  const [formData, setFormData] = useState<FormData>({
    id: null,
    name: "",
    price: "",
  });

  async function initDatabase() {
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT,
          price TEXT
        );
      `);
    } catch (e) {
      console.log(e);
    }
  }

  
  useEffect(() => {
    const init = async () => {
      await initDatabase();
      await loadItems();
    };
    init();
  }, []);

  async function loadItems() {
    try {
      const result = await db.getAllAsync("SELECT * FROM items ORDER BY id DESC");
      setItems(result as Item[]);
    } catch (error) {
      Alert.alert("Error", "Gagal load data");
      console.log(error);
    }
  }

  async function saveItem() {
    if (!formData.name || !formData.price) {
      Alert.alert("Error", "Isi semua!");
      return;
    }

    try {
      if (formData.id) {
        await db.runAsync(
          "UPDATE items SET name = ?, price = ? WHERE id = ?",
          [formData.name, formData.price, formData.id]
        );
      } else {
        await db.runAsync(
          "INSERT INTO items (name, price) VALUES (?, ?)",
          [formData.name, formData.price]
        );
      }

      await loadItems();
      resetForm();
    } catch (error) {
      Alert.alert("Error", "Gagal simpan");
      console.log(error);
    }
  }

 
  async function deleteItem(id: number) {
    try {
      await db.runAsync("DELETE FROM items WHERE id = ?", [id]);
      await loadItems();
    } catch (error) {
      Alert.alert("Error", "Gagal hapus");
      console.log(error);
    }
  }

  
  function editItem(item: Item) {
    setFormData({ id: item.id, name: item.name, price: item.price });
  }

  function resetForm() {
    setFormData({ id: null, name: "", price: "" });
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        label="Nama Barang"
        value={formData.name}
        onChangeText={(text) => setFormData({ ...formData, name: text })}
        style={{ marginBottom: 8 }}
      />

      <TextInput
        label="Harga"
        value={formData.price}
        keyboardType="number-pad"
        onChangeText={(text) => setFormData({ ...formData, price: text })}
        style={{ marginBottom: 8 }}
      />

      <Button mode="contained" onPress={saveItem} style={{ marginBottom: 16 }}>
        {formData.id ? "Update" : "Tambah"}
      </Button>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: 8 }}>
            <Card.Content>
              <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                {item.name}
              </Text>
              <Text>Rp {item.price}</Text>
            </Card.Content>

            <Card.Actions>
              <Button onPress={() => editItem(item)}>Edit</Button>
              <Button onPress={() => deleteItem(item.id)} textColor="red">
                Hapus
              </Button>
            </Card.Actions>
          </Card>
        )}
      />
    </View>
  );
}