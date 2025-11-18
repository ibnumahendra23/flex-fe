import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/utils/format";

const stageOrder = ["profile", "permission"] as const;

const stageCopy: Record<(typeof stageOrder)[number], { title: string; description: string }> = {
  profile: {
    title: "Crew Profielen Laden",
    description: "We synchroniseren je Roofer Apps account, teams en bedrijfsgegevens.",
  },
  permission: {
    title: "Taken & Rollen Afstemmen",
    description: "We controleren welke dashboards, projecten en tools je mag openen.",
  },
};

type RooferStageLoaderProps = {
  stage: (typeof stageOrder)[number];
};

export function RooferStageLoader({ stage }: RooferStageLoaderProps) {
  const activeIndex = stageOrder.indexOf(stage);

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white relative overflow-hidden flex flex-col">
      <AnimatedBackdrop />
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12 text-center gap-10">
        <div className="space-y-4 max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.8, y: 0 }}
            transition={{ duration: 0.6 }}
            className="uppercase tracking-[0.35em] text-xs text-slate-300"
          >
            Roofer Apps
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-4xl md:text-5xl font-semibold"
          >
            Een momentje, we leggen de {stage === "profile" ? "fundering" : "laatste shingles"}…
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="text-slate-300 text-base md:text-lg"
          >
            Dit duurt maar een paar seconden. Je ziet meteen wanneer we van Profielen naar Permissies overschakelen.
          </motion.p>
        </div>

        <div className="w-full max-w-4xl space-y-8">
          {stageOrder.map((key, index) => {
            const status = index < activeIndex ? "complete" : index === activeIndex ? "active" : "pending";
            return (
              <StageCard key={key} status={status} title={stageCopy[key].title} description={stageCopy[key].description} index={index} />
            );
          })}
        </div>
      </div>
      <SkylineAccent />
    </div>
  );
}

type StageCardProps = {
  title: string;
  description: string;
  status: "active" | "pending" | "complete";
  index: number;
};

const StageCard = ({ title, description, status, index }: StageCardProps) => {
  const isActive = status === "active";
  const isComplete = status === "complete";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 }}
      className={cn(
        "relative rounded-3xl border px-6 py-5 md:px-8 md:py-6 bg-slate-900/60 backdrop-blur-sm flex flex-col gap-3",
        isActive && "border-cyan-400/80 shadow-[0_0_30px_rgba(6,182,212,0.25)]",
        isComplete && "border-emerald-400/70",
        status === "pending" && "border-white/10"
      )}
    >
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ rotate: isActive ? 360 : 0 }}
          transition={{ repeat: isActive ? Infinity : 0, duration: 2, ease: "linear" }}
          className={cn(
            "h-12 w-12 rounded-2xl flex items-center justify-center",
            isComplete ? "bg-emerald-500/20 text-emerald-300" : isActive ? "bg-cyan-500/20 text-cyan-300" : "bg-white/10 text-white/60"
          )}
        >
          {isComplete ? <Check className="h-5 w-5" /> : isActive ? <Loader2 className="h-5 w-5 animate-spin" /> : <span className="text-lg">0{index + 1}</span>}
        </motion.div>
        <div className="text-left">
          <p className="text-xs uppercase tracking-[0.35em] text-white/60">Stap 0{index + 1}</p>
          <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        </div>
      </div>
      <p className="text-slate-300 text-sm md:text-base leading-relaxed">{description}</p>
      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-white/60">
        <div className={cn("h-[2px] flex-1 rounded-full", isComplete || isActive ? "bg-gradient-to-r from-cyan-400 to-emerald-400" : "bg-white/15")} />
        <span>{status === "pending" ? "in wachtrij" : status === "active" ? "bezig" : "voltooid"}</span>
      </div>
    </motion.div>
  );
};

const AnimatedBackdrop = () => {
  return (
    <>
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.25),_transparent_60%)]"
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/30 blur-3xl"
        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.4, 0.8, 0.4] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 left-10 h-40 w-40 rounded-full bg-emerald-500/25 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, -20, 0], opacity: [0.2, 0.45, 0.2] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-32 right-4 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl"
        animate={{ x: [0, -30, 0], opacity: [0.25, 0.6, 0.25] }}
        transition={{ repeat: Infinity, duration: 9, ease: "easeInOut" }}
      />
    </>
  );
};

const SkylineAccent = () => {
  return (
    <div className="relative h-32 w-full overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 px-8">
        {Array.from({ length: 10 }).map((_, idx) => (
          <motion.div
            key={idx}
            className="flex-1"
            initial={{ scaleY: 0.4 }}
            animate={{
              scaleY: [0.4 + (idx % 3) * 0.2, 0.9, 0.4 + (idx % 3) * 0.2],
            }}
            transition={{ repeat: Infinity, duration: 4 + idx * 0.3, ease: "easeInOut" }}
          >
            <div className="mx-auto w-7 rounded-t-lg bg-gradient-to-t from-slate-800 via-slate-700 to-slate-600 h-24 shadow-[0_10px_30px_rgba(0,0,0,0.4)]" />
          </motion.div>
        ))}
      </div>
      <motion.div
        className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.4em] text-white/60"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <span>Rooftops Aligning</span>
      </motion.div>
    </div>
  );
};

export default RooferStageLoader;
