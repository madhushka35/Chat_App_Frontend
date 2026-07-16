import apiClient from "./apiClient";

export const login = async (
  email: string,

  password: string,
) => {
  const response = await apiClient.post(
    "/user/login",

    {
      email,

      password,
    },
  );

  return response.data;
};

export const registerUser = async (
  full_name: string,
  mobile: string,
  email: string,
  password: string,
) => {
  const response = await apiClient.post("/user/register", {
    full_name,
    mobile,
    email,
    password,
  });

  return response.data;
};
