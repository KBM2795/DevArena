"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface TechCategory {
    id: string;
    name: string;
    technologies: { id: string; name: string }[];
}

const allTechnologies: TechCategory[] = [
    {
        id: "languages",
        name: "Languages",
        technologies: [
            { id: "javascript", name: "JavaScript" },
            { id: "typescript", name: "TypeScript" },
            { id: "python", name: "Python" },
            { id: "go", name: "Go" },
            { id: "rust", name: "Rust" },
            { id: "java", name: "Java" },
        ],
    },
    {
        id: "frontend",
        name: "Frontend",
        technologies: [
            { id: "react", name: "React" },
            { id: "nextjs", name: "Next.js" },
            { id: "vue", name: "Vue" },
            { id: "angular", name: "Angular" },
            { id: "svelte", name: "Svelte" },
            { id: "tailwind", name: "Tailwind CSS" },
        ],
    },
    {
        id: "backend",
        name: "Backend",
        technologies: [
            { id: "nodejs", name: "Node.js" },
            { id: "express", name: "Express" },
            { id: "fastapi", name: "FastAPI" },
            { id: "django", name: "Django" },
            { id: "spring", name: "Spring Boot" },
            { id: "gin", name: "Gin (Go)" },
        ],
    },
    {
        id: "database",
        name: "Databases",
        technologies: [
            { id: "postgresql", name: "PostgreSQL" },
            { id: "mongodb", name: "MongoDB" },
            { id: "mysql", name: "MySQL" },
            { id: "redis", name: "Redis" },
            { id: "supabase", name: "Supabase" },
        ],
    },
    {
        id: "devops",
        name: "DevOps & Cloud",
        technologies: [
            { id: "docker", name: "Docker" },
            { id: "kubernetes", name: "Kubernetes" },
            { id: "aws", name: "AWS" },
            { id: "gcp", name: "GCP" },
            { id: "vercel", name: "Vercel" },
        ],
    },
    {
        id: "mobile",
        name: "Mobile",
        technologies: [
            { id: "reactnative", name: "React Native" },
            { id: "flutter", name: "Flutter" },
            { id: "swift", name: "Swift" },
            { id: "kotlin", name: "Kotlin" },
        ],
    },
    {
        id: "ai",
        name: "AI & ML",
        technologies: [
            { id: "tensorflow", name: "TensorFlow" },
            { id: "pytorch", name: "PyTorch" },
            { id: "langchain", name: "LangChain" },
            { id: "openai", name: "OpenAI API" },
        ],
    },
];

// Map paths to relevant categories
const pathCategoryMap: Record<string, string[]> = {
    frontend: ["languages", "frontend"],
    backend: ["languages", "backend", "database"],
    fullstack: ["languages", "frontend", "backend", "database", "devops"],
    ai: ["languages", "ai"],
    mobile: ["languages", "mobile"],
};

interface TechnologiesStepProps {
    selectedPaths: string[];
    selected: string[];
    onSelect: (technologies: string[]) => void;
}

export default function TechnologiesStep({
    selectedPaths,
    selected,
    onSelect,
}: TechnologiesStepProps) {
    // Get relevant categories based on selected paths
    const relevantCategoryIds = new Set<string>();
    selectedPaths.forEach((path) => {
        const categories = pathCategoryMap[path] || [];
        categories.forEach((cat) => relevantCategoryIds.add(cat));
    });

    // If no paths selected, show all
    const categoriesToShow =
        relevantCategoryIds.size > 0
            ? allTechnologies.filter((cat) => relevantCategoryIds.has(cat.id))
            : allTechnologies;

    const toggleTech = (techId: string) => {
        if (selected.includes(techId)) {
            onSelect(selected.filter((t) => t !== techId));
        } else {
            onSelect([...selected, techId]);
        }
    };

    return (
        <div className="space-y-6">
            <p className="text-center text-muted-foreground text-sm">
                Select the technologies you want to learn or work with
            </p>

            {categoriesToShow.map((category, catIndex) => (
                <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: catIndex * 0.1 }}
                    className="space-y-3"
                >
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        {category.name}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {category.technologies.map((tech) => {
                            const isSelected = selected.includes(tech.id);
                            return (
                                <button
                                    key={tech.id}
                                    onClick={() => toggleTech(tech.id)}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                                        "border focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
                                        "flex items-center gap-2",
                                        isSelected
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-card text-foreground border-border hover:border-primary/50 hover:bg-accent/50"
                                    )}
                                >
                                    {isSelected && <Check className="size-3" />}
                                    {tech.name}
                                </button>
                            );
                        })}
                    </div>
                </motion.div>
            ))}

            {selected.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pt-4 text-center text-sm text-muted-foreground"
                >
                    {selected.length} technolog{selected.length === 1 ? "y" : "ies"} selected
                </motion.div>
            )}
        </div>
    );
}
