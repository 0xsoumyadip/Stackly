"use client";
import {
    House,
    Folder,
    LayoutTemplate,
    PanelLeftClose
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";

const navigation = [
    { name: "Home", href: "/home", icon: House },
    { name: "My Projects", href: "/projects", icon: Folder },
    { name: "Templates", href: "/templates", icon: LayoutTemplate },
];
export function Sidebar() {

    const [collapse, setCollapsed] = useState(false);

    return (
        <div className={` w-15 shadow-2xl flex flex-col items-center border ${collapse ? "w-15" : "w-60"}`}>
            <button onClick={() => setCollapsed(!collapse)}>
                <PanelLeftClose
                    className={`h-5 w-5 transition-transform 
              ${collapse ? "rotate-180" : ""}`}
                />
            </button>
            {navigation.map((item) => {
                const Icon = item.icon;
                const path = item.href;
                return <div key={item.name} className="py-5 cursor-pointer hover:bg-gray-300 w-full flex justify-center items-center rounded-2xl">
                    <Link href={path}>
                        <Icon />
                    </Link>
                </div>;
            })}
        </div>
    )
}