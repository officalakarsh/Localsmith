import { createContext, useContext, type ReactNode } from 'react';

export type FileSource = 'drop' | 'pick' | 'paste';

/** App-wide actions provided by <AppChrome>, consumed by pages and tool shells. */
export interface ShellActions {
  openFileInRouter: (file: File, source: FileSource) => void;
  triggerPaste: () => void;
  openCommandPalette: () => void;
  openFilePicker: () => void;
  setToolHeaderActions: (actions: ReactNode) => void;
}

const noop = () => undefined;

export const ShellContext = createContext<ShellActions>({
  openFileInRouter: noop,
  triggerPaste: noop,
  openCommandPalette: noop,
  openFilePicker: noop,
  setToolHeaderActions: noop
});

export function useShell(): ShellActions {
  return useContext(ShellContext);
}
