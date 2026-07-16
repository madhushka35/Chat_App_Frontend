interface CachedUser {
  full_name: string;
  profile_image?: string | null;
}

const usersById = new Map<number, CachedUser>();

export const cacheUsers = (
  users: { user_id: number; full_name: string; profile_image?: string | null }[],
) => {
  users.forEach((user) =>
    usersById.set(user.user_id, {
      full_name: user.full_name,
      profile_image: user.profile_image,
    }),
  );
};

export const getCachedUser = (userId: number) => usersById.get(userId);
