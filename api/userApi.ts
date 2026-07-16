import apiClient from "./apiClient";

export const getAllUsers = async () => {
  const response = await apiClient.get("/user/all");

  return response.data;
};

export const getProfile = async () => {
  const response = await apiClient.get("/user/profile");
  return response.data;
};

export const updateProfile = async (
  full_name: string,
  mobile: string,
  about: string,
) => {
  const response = await apiClient.put("/user/profile", {
    full_name,
    mobile,
    about,
  });

  return response.data;
};

export const uploadProfileImage = async (imageUri: string) => {
  const formData = new FormData();

  formData.append("image", {
    uri: imageUri,
    name: "profile.jpg",
    type: "image/jpeg",
  } as any);

  const response = await apiClient.post("/user/profile-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const blockUser = async (userId: number) => {
  const response = await apiClient.post(`/user/block/${userId}`);
  return response.data;
};

export const unblockUser = async (userId: number) => {
  const response = await apiClient.delete(`/user/block/${userId}`);
  return response.data;
};

export const getBlockedUsers = async () => {
  const response = await apiClient.get("/user/blocked");
  return response.data;
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
) => {
  const response = await apiClient.put("/user/password", {
    currentPassword,
    newPassword,
  });

  return response.data;
};

export const deleteAccount = async () => {
  const response = await apiClient.delete("/user/account");
  return response.data;
};
