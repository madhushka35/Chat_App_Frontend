export interface ToastData {
  title: string;
  body: string;
  avatar?: string;
  onPress?: () => void;
}

type Listener = (data: ToastData) => void;

let listener: Listener | null = null;

export const registerToastListener = (l: Listener | null) => {
  listener = l;
};

export const showToast = (data: ToastData) => {
  listener?.(data);
};
