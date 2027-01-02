"use client";

import { useState } from "react";

interface EditorToolbarProps {
    onSave: () => void;
    onFormat: () => void;
    onToggleWordWrap: (enabled: boolean) => void;
    onToggleMiniMap: (enabled: boolean) => void;
}

export function EditorToolbar({onSave, onFormat, onToggleWordWrap, onToggleMiniMap}: EditorToolbarProps) {

    const [ wordWrap, setWordWrap ] = useState(false);
    const [miniMap, setMiniMap] = useState(true);

    function toggleWordWrap() {
        const nextValue = !wordWrap;

        setWordWrap(nextValue);
        onToggleWordWrap(nextValue);
    }

    function toggleMiniMap() {
        const nextValue = !miniMap;

        setMiniMap(nextValue);
        onToggleMiniMap(nextValue);
    }

    return (
          <div className="flex h-10 items-center justify-between border-b border-neutral-800 bg-neutral-900 px-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="rounded px-3 py-1 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white"
          title="Save file (Ctrl + S)"
        >
          Save
        </button>

        <button
          onClick={onFormat}
          className="rounded px-3 py-1 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white"
          title="Format document"
        >
          Format
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-400">
          <input
            type="checkbox"
            checked={wordWrap}
            onChange={toggleWordWrap}
          />
          Word Wrap
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-400">
          <input
            type="checkbox"
            checked={miniMap}
            onChange={toggleMiniMap}
          />
          Minimap
        </label>
      </div>
    </div>
    )
}