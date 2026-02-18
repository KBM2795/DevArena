"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Globe, Server, Layers, Brain, Smartphone, Check } from "lucide-react";

interface PathOption {
    id: string;
    label: string;
    description: string;
    icon: React.ReactNode;
}

const paths: PathOption[] = [
    {
        id: "frontend",
        label: "Frontend",
        description: "Build beautiful user interfaces",
        icon: <Globe className="size-7" />,
    },
    {
        id: "backend",
        label: "Backend",
        description: "APIs, servers & databases",
        icon: <Server className="size-7" />,
    },
    {
        id: "fullstack",
        label: "Fullstack",
        description: "End-to-end web development",
        icon: <Layers className="size-7" />,
    },
    {
        id: "ai",
        label: "AI / ML",
        description: "Machine learning & AI systems",
        icon: <Brain className="size-7" />,
    },
    {
        id: "mobile",
        label: "App Dev",
        description: "iOS & Android applications",
        icon: <Smartphone className="size-7" />,
    },
];

interface PathStepProps {
    selected: string[];
    onSelect: (paths: string[]) => void;
}

export default function PathStep({ selected, onSelect }: PathStepProps) {
    const togglePath = (pathId: string) => {
        if (selected.includes(pathId)) {
            onSelect(selected.filter((p) => p !== pathId));
        } else {
            onSelect([...selected, pathId]);
        }
    };

    return (
        <div className="space-y-4">
            <p className="text-center text-muted-foreground text-sm">
                Select one or more paths that interest you
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paths.map((path, index) => {
                    const isSelected = selected.includes(path.id);
                    return (
                        <motion.button
                            key={path.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.08 }}
                            onClick={() => togglePath(path.id)}
                            className={cn(
                                "relative p-6 rounded-xl border-2 text-center transition-all duration-200",
                                "hover:border-primary/50 hover:bg-accent/50",
                                "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
                                isSelected
                                    ? "border-primary bg-primary/5 dark:bg-primary/10"
                                    : "border-border bg-card"
                            )}
                        >
                            {/* Checkmark */}
                            {isSelected && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute top-3 right-3 p-1 rounded-full bg-primary text-primary-foreground"
                                >
                                    <Check className="size-3" />
                                </motion.div>
                            )}

                            <div className="flex flex-col items-center gap-3">
                                <div
                                    className={cn(
                                        "p-4 rounded-xl transition-colors",
                                        isSelected
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-secondary text-secondary-foreground"
                                    )}
                                >
                                    {path.icon}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg">{path.label}</h3>
                                    <p className="text-muted-foreground text-sm mt-1">
                                        {path.description}
                                    </p>
                                </div>
                            </div>
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}
