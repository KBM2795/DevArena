"use client";

import { motion, useScroll, useSpring, useTransform, MotionValue } from "framer-motion";
import React, { useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type CharacterProps = {
    char: string;
    index: number;
    centerIndex: number;
    scrollYProgress: MotionValue<number>;
};

const CharacterV1 = ({
    char,
    index,
    centerIndex,
    scrollYProgress,
}: CharacterProps) => {
    const isSpace = char === " ";

    const distanceFromCenter = index - centerIndex;

    const x = useTransform(
        scrollYProgress,
        [0, 0.5], // Faster scroll trigger
        [distanceFromCenter * 50, 0],
    );
    const rotateX = useTransform(
        scrollYProgress,
        [0, 0.5], // Faster scroll trigger
        [distanceFromCenter * 50, 0],
    );

    return (
        <motion.span
            className={cn("inline-block text-foreground", isSpace && "w-4")}
            style={{
                x,
                rotateX,
            }}
        >
            {char}
        </motion.span>
    );
};

// V2 now handles React Elements (Icons) or Strings (Image Paths)
const TechItem = ({
    icon,
    label,
    index,
    centerIndex,
    scrollYProgress,
}: { icon: React.ReactNode | string, label: string } & CharacterProps) => {
    const distanceFromCenter = index - centerIndex;

    const x = useTransform(
        scrollYProgress,
        [0, 0.5],
        [distanceFromCenter * 60, 0],
    );
    const scale = useTransform(scrollYProgress, [0, 0.5], [0.6, 1]);

    const y = useTransform(
        scrollYProgress,
        [0, 0.5],
        [Math.abs(distanceFromCenter) * 40, 0],
    );

    return (
        <motion.div
            className="inline-flex flex-col items-center gap-3 mx-4"
            style={{
                x,
                scale,
                y,
                transformOrigin: "center",
            }}
        >
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-card shadow-sm border border-border flex items-center justify-center text-card-foreground p-4 relative overflow-hidden">
                {typeof icon === 'string' ? (
                    <Image
                        src={icon}
                        alt={label}
                        fill
                        className="object-contain p-3"
                    />
                ) : (
                    icon
                )}
            </div>
            <span className="text-sm font-medium text-muted-foreground">{label}</span>
        </motion.div>
    );
};

export function SocialProof() {
    const targetRef = useRef<HTMLDivElement | null>(null);
    const targetRef2 = useRef<HTMLDivElement | null>(null);

    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start end", "end start"]
    });
    const { scrollYProgress: scrollYProgress2 } = useScroll({
        target: targetRef2,
        offset: ["start end", "end start"]
    });

    // Smooth out the scroll progress to remove stutter
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    const smoothProgress2 = useSpring(scrollYProgress2, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    const text = "At DevArena";
    const characters = text.split("");
    const centerIndex = Math.floor(characters.length / 2);

    const techStack = [
        { name: "Node.js", icon: "/assets/techLearn/nodejs.png" },
        { name: "Express", icon: "/assets/techLearn/express.png" },
        { name: "Tailwind", icon: "/assets/techLearn/tailwind.png" },
        { name: "n8n", icon: "/assets/techLearn/n8n.png" },
        { name: "React", icon: "/assets/techLearn/react.png" },
        { name: "GitHub", icon: "/assets/techLearn/github.png" },
        { name: "Fullstack", icon: "/assets/techLearn/full stack.png" },
    ];
    const iconCenterIndex = Math.floor(techStack.length / 2);

    return (
        <div className="w-full bg-muted/20 overflow-hidden relative">
            {/* Decorative Clay Element */}
            <div className="absolute top-20 right-10 md:right-32 w-28 h-28 md:w-44 md:h-44 z-0 pointer-events-none opacity-80 hidden md:block">
                <Image
                    src="/assets/claytoys/4.png"
                    alt="Clay Toy Shape"
                    width={500}
                    height={500}
                    className="object-contain w-full h-full drop-shadow-lg rotate-6"
                />
            </div>

            <div className="pt-20 pb-4 relative z-10 grid content-start justify-items-center gap-6 text-center text-foreground">
                <span className="relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:from-background after:to-foreground after:content-['']">
                    Scroll to explore
                </span>
            </div>

            {/* Section 1: Text Animation */}
            <div
                ref={targetRef}
                className="relative box-border flex h-[90vh] items-start pt-[20vh] justify-center gap-[2vw] overflow-hidden bg-transparent p-[2vw]"
            >
                <div
                    className="md:w-full md:max-w-6xl text-center text-5xl md:text-8xl font-bold uppercase tracking-tighter text-foreground"
                    style={{
                        perspective: "500px",
                    }}
                >
                    {characters.map((char, index) => (
                        <CharacterV1
                            key={index}
                            char={char}
                            index={index}
                            centerIndex={centerIndex}
                            scrollYProgress={smoothProgress}
                        />
                    ))}
                </div>
            </div>

            {/* Section 2: Tech Animation */}
            <div
                ref={targetRef2}
                className="relative -mt-[50vh] box-border flex h-[100vh] flex-col items-center pt-[30vh] justify-start gap-[2vw] overflow-hidden bg-transparent p-[2vw]"
            >
                <p className="flex items-center justify-center gap-3 text-2xl font-medium tracking-tight text-foreground mb-8">
                    <Bracket className="h-12 text-foreground" />
                    <span className="font-medium">
                        You will learn to build with
                    </span>
                    <Bracket className="h-12 scale-x-[-1] text-foreground" />
                </p>
                <div className="w-full max-w-6xl text-center flex justify-center items-center flex-wrap md:flex-nowrap">
                    {techStack.map((tech, index) => (
                        <TechItem
                            key={index}
                            char="" // Unused
                            label={tech.name}
                            icon={tech.icon}
                            index={index}
                            centerIndex={iconCenterIndex}
                            scrollYProgress={smoothProgress2}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};


const Bracket = ({ className }: { className: string }) => {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 27 78"
            className={className}
        >
            <path
                fill="currentColor"
                d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
            ></path>
        </svg>
    );
};

