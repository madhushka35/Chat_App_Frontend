import apiClient from "./apiClient";

export const createChat = async (receiverId: number) => {
  const response = await apiClient.post(
    "/chat/create",

    {
      receiverId,
    },
  );

  return response.data;
};

export const getChatHistory = async (chatId: number) => {
  const response = await apiClient.get(`/chat/history/${chatId}`);

  return response.data;
};

export const getRecentChats = async () => {
  const response = await apiClient.get("/chat/recent");
  return response.data;
};

export const uploadChatImage = async (imageUri: string) => {
  const formData = new FormData();

  formData.append("image", {
    uri: imageUri,
    name: "chat.jpg",
    type: "image/jpeg",
  } as any);

  const response = await apiClient.post("/chat/upload-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const uploadChatAudio = async (audioUri: string) => {
  const formData = new FormData();
  const extension = audioUri.split(".").pop() || "m4a";

  formData.append("audio", {
    uri: audioUri,
    name: `voice.${extension}`,
    type: `audio/${extension}`,
  } as any);

  const response = await apiClient.post("/chat/upload-audio", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const createGroupChat = async (name: string, memberIds: number[]) => {
  const response = await apiClient.post("/chat/create-group", {
    name,
    memberIds,
  });

  return response.data;
};

export const getGroupMembers = async (chatId: number) => {
  const response = await apiClient.get(`/chat/group/${chatId}/members`);

  return response.data;
};
