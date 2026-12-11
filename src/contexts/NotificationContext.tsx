// App-wide toasts: notify({ type, title, message }) from any page. (In-app messages only;
// phone notifications for reminders live in device/Reminders.ts.)
import React, { createContext, useContext, useReducer } from 'react';
import Toast from '../components/toast/Toast';
import { toastDurationMs } from '../constants/data';
import { errorHaptic, successHaptic } from '../device/Haptics';

export type NotificationType = 'SUCCESS' | 'ERROR' | 'INFO';
export type NotificationInput = { type: NotificationType; title: string; message: string };
type NotificationItem = NotificationInput & { id: number };
type Action = { type: 'ADD'; item: NotificationItem } | { type: 'REMOVE'; id: number };

const reducer = (state: NotificationItem[], action: Action): NotificationItem[] => {
  if (action.type === 'ADD') {
    return [...state, action.item];
  } else {
    return state.filter((item) => item.id !== action.id);
  }
};

const NotificationContext = createContext<(input: NotificationInput) => void>(() => {});

let nextId = 1;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);

  const notify = (input: NotificationInput) => {
    const id = nextId++;
    // the result is felt as well as seen
    if (input.type === 'SUCCESS') {
      successHaptic();
    } else if (input.type === 'ERROR') {
      errorHaptic();
    } else {
      // info toasts stay silent
    }
    dispatch({ type: 'ADD', item: { ...input, id } });
    setTimeout(() => dispatch({ type: 'REMOVE', id }), toastDurationMs);
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Toast items={items} onClose={(id) => dispatch({ type: 'REMOVE', id })} />
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);
