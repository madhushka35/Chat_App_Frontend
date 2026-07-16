import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "chat_app_token";

export const saveToken = async (token: string) => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const getToken = async () => {
  return await AsyncStorage.getItem(TOKEN_KEY);
};

export const removeToken = async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
};

const USER_KEY = "chat_app_user";

export const saveUser = async (user: any) => {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = async () => {
  const data = await AsyncStorage.getItem(USER_KEY);

  if (!data) return null;

  return JSON.parse(data);
};

export const removeUser = async () => {
  await AsyncStorage.removeItem(USER_KEY);
};

export const logout = async () => {
  await AsyncStorage.multiRemove(["chat_app_token", "chat_app_user"]);
};
