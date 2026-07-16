let activeChatUserId: number | null = null;

export const setActiveChatUserId = (userId: number | null) => {
  activeChatUserId = userId;
};

export const getActiveChatUserId = () => activeChatUserId;
