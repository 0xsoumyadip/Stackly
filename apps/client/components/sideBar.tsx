"use client";
import {
    House,
    Folder,
    CodeXml,
    PanelLeftClose
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
    { name: "Home", href: "/home", icon: House },
    { name: "My Projects", href: "/projects", icon: Folder },
    { name: "Workspace", href: "/workspace", icon: CodeXml },
];
export function Sidebar() {
    const pathName = usePathname();
    const [collapse, setCollapsed] = useState(false);

    return (
        <div className={` w-15 shadow-2xl flex flex-col items-center border overflow-hidden transition-[width] duration-300 ease-in-out ${collapse ? "w-15" : "w-50"}`}>
            <button onClick={() => setCollapsed(!collapse)} className="self-end p-2">
                <PanelLeftClose
                    className={`size-5 transition-transform duration-300
              ${collapse ? "rotate-180" : ""}`}
                />
            </button>
            {navigation.map((item) => {
                const Icon = item.icon;
                const path = item.href;
                const isActive = item.href || pathName.startsWith(`${item.href}`)
                return <div key={item.name} className="py-5  cursor-pointer hover:bg-gray-300 w-full flex justify-center items-center rounded-2xl">
                    <Link href={path} aria-current={isActive ? "page": undefined} className="flex w-full items-center gap-3 px-3">
                        <Icon className="size-6 shrink=0" />
                        {!collapse && item.name}
                    </Link>
                </div>;
            })}
        </div>
    )
}