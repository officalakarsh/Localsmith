import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useT } from '../i18n';
import { useRoute } from '../navigation';
import { createFileFromPastedText } from '../state/file-handoff';
import { bootPreferences } from '../state/preferences';
import { getToolBySlug } from '../tools/registry';
import { isExtensionRuntime, resolveAssetUrl } from '../utils/assets';
import { BUILD_TARGET, IS_PRODUCTION } from '../utils/runtime';
import { AppLayout } from '../components/layout/AppLayout';
import { CommandPaletteDialog } from '../components/modals/CommandPaletteDialog';
import { UniversalFileDialog } from '../components/modals/UniversalFileDialog';
import { ToolTopBarHeader } from '../components/shell/ToolShell';
import { ShellContext, type FileSource, type ShellActions } from './context';

/**
 * Persistent application chrome: sidebar, top bar, footer, command palette,
 * universal file router, global drag/drop + paste + keyboard shortcuts.
 * Rendered once by the Next.js [locale] layout (and by the extension entry),
 * so its state survives page navigations.
 */
export function AppChrome({ children }: { children: ReactNode }) {
  const route = useRoute();
  const { t, toolMeta } = useT();

  const [commandOpen, setCommandOpen] = useState(false);
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [routedFile, setRoutedFile] = useState<File | null>(null);
  const [routedSource, setRoutedSource] = useState<FileSource>('pick');
  const [fileNotice, setFileNotice] = useState<string | null>(null);
  const [globalDragOver, setGlobalDragOver] = useState(false);
  const [toolHeaderActions, setToolHeaderActions] = useState<ReactNode>(null);
  const hiddenFileInputRef = useRef<HTMLInputElement>(null);

  // Apply saved theme/preferences once on the client; register the offline service worker.
  useEffect(() => {
    bootPreferences();
    if (
      IS_PRODUCTION &&
      BUILD_TARGET === 'web' &&
      !isExtensionRuntime() &&
      'serviceWorker' in navigator
    ) {
      navigator.serviceWorker.register(resolveAssetUrl('sw.js')).catch(() => {
        // Service worker registration is best-effort
      });
    }
  }, []);

  const openFileInRouter = useCallback((file: File, source: FileSource) => {
    setFileNotice(null);
    setRoutedFile(file);
    setRoutedSource(source);
    setFileDialogOpen(true);
  }, []);

  const triggerPaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard?.readText?.();
      if (text && text.trim().length > 0) {
        const { file } = createFileFromPastedText(text);
        openFileInRouter(file, 'paste');
        return;
      }
    } catch {
      // Clipboard API requires gesture/permission in some contexts
    }
    setRoutedFile(null);
    setRoutedSource('paste');
    setFileNotice(t('dialogs.universalFile.pasteEmpty'));
    setFileDialogOpen(true);
  }, [openFileInRouter, t]);

  // Global keyboard shortcuts (Cmd/Ctrl+K, Cmd/Ctrl+O) and clipboard paste routing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (key === 'o') {
        e.preventDefault();
        setRoutedFile(null);
        setFileNotice(null);
        setFileDialogOpen(true);
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        openFileInRouter(files[0], 'paste');
        return;
      }
      const text = e.clipboardData?.getData('text/plain');
      if (text && text.trim().length > 0) {
        e.preventDefault();
        const { file } = createFileFromPastedText(text);
        openFileInRouter(file, 'paste');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [openFileInRouter]);

  // Global drag-and-drop overlay when dragging files from the OS
  useEffect(() => {
    let dragCounter = 0;
    const hasFiles = (dt: DataTransfer | null) =>
      Boolean(dt && Array.from(dt.types || []).includes('Files'));

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e.dataTransfer)) return;
      e.preventDefault();
      dragCounter++;
      setGlobalDragOver(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e.dataTransfer)) return;
      e.preventDefault();
    };
    const onDragLeave = () => {
      if (dragCounter > 0) dragCounter--;
      if (dragCounter === 0) setGlobalDragOver(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e.dataTransfer)) return;
      const alreadyHandled = e.defaultPrevented; // e.g. the home page dropzone
      e.preventDefault();
      dragCounter = 0;
      setGlobalDragOver(false);
      if (alreadyHandled) return;
      const dropped = e.dataTransfer?.files?.[0];
      if (dropped) openFileInRouter(dropped, 'drop');
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [openFileInRouter]);

  const activeTool = route.kind === 'tool' ? getToolBySlug(route.slug) : undefined;

  // Tool header actions belong to the current tool only
  useEffect(() => {
    if (route.kind !== 'tool') setToolHeaderActions(null);
  }, [route.kind]);

  const viewLabel = useMemo(() => {
    switch (route.kind) {
      case 'home':
        return t('topBar.dashboard');
      case 'category':
        return t(`categories.${route.category}.name`).toUpperCase();
      case 'tool':
        return toolMeta(route.slug).name.toUpperCase();
      case 'not-found':
        return '404';
      default:
        return t(`nav.${route.kind}`).toUpperCase();
    }
  }, [route, t, toolMeta]);

  const shellActions = useMemo<ShellActions>(
    () => ({
      openFileInRouter,
      triggerPaste: () => void triggerPaste(),
      openCommandPalette: () => setCommandOpen(true),
      openFilePicker: () => hiddenFileInputRef.current?.click(),
      setToolHeaderActions
    }),
    [openFileInRouter, triggerPaste]
  );

  return (
    <ShellContext.Provider value={shellActions}>
      <input
        ref={hiddenFileInputRef}
        type="file"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) openFileInRouter(picked, 'pick');
          e.target.value = '';
        }}
      />

      <AppLayout
        viewLabel={viewLabel}
        toolHeaderSlot={activeTool ? <ToolTopBarHeader tool={activeTool} /> : undefined}
        toolActionsSlot={activeTool ? toolHeaderActions : undefined}
        hideFooter={Boolean(activeTool)}
      >
        {children}
      </AppLayout>

      <CommandPaletteDialog open={commandOpen} onClose={() => setCommandOpen(false)} />

      <UniversalFileDialog
        open={fileDialogOpen}
        file={routedFile}
        source={routedSource}
        notice={fileNotice}
        onClose={() => setFileDialogOpen(false)}
        onSelectFile={openFileInRouter}
      />

      {globalDragOver && (
        <div className="jk-global-drop-overlay">
          <div className="text-center space-y-2 p-6 bg-white border-2 border-[#111111] rounded-xl shadow-[6px_6px_0_#111111]">
            <div className="text-2xl font-black uppercase">{t('home.dropTitle')}</div>
            <div className="text-sm font-bold">{t('home.dropSubtitle')}</div>
          </div>
        </div>
      )}
    </ShellContext.Provider>
  );
}
