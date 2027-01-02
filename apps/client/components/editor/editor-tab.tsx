"use client";

import { EditorTab } from "@/types/editor.type";

interface EditorTabsProps {
    tabs: EditorTab[];
    activeFileId: string | null;
    onSelect: (fileId: string) => void;
    onClose: (fileId: string) => void;
}

export function EditorTabs({ tabs, activeFileId, onSelect, onClose }: EditorTabsProps) {
    return (
        <div className="flex h-10 items-center overflow-x-auto border-b border-neutral-800 bg-neutral-900">
            {tabs.map((tab) => {
                const isActive = tab.fileId === activeFileId;

                return (
                    <div
                        key={tab.fileId}
                        onClick={() => onSelect(tab.fileId)}
                        className={`group flex h-full min-w-fit cursor-pointer items-center gap-3 border-r border-neutral-800 px-4 text-sm ${isActive
                            ? "border-t-2 border-t-blue-500 bg-neutral-950 text-white"
                            : "text-neutral-400 hover:bg-neutral-800"
                            }`}
                    >
                        <span>{tab.name}</span>

                        {tab.isDirty && (
                            <span className="h-2 w-2 rounded-full bg-white" />
                        )}

                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onClose(tab.fileId);
                            }}
                            className="rounded px-1 text-neutral-500 hover:bg-neutral-700 hover:text-white"
                            aria-label={`Close ${tab.name}`}
                        >
                            ×
                        </button>
                    </div>
                );
            })}
        </div>
    )
}