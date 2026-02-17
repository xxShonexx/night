import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const EVENT_DATE = new Date("2026-05-10T13:00:00");

const HeroSection = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = EVENT_DATE.getTime() - Date.now();
      if (diff <= 0) return setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const scrollToReg = () => {
    document.querySelector("#registration")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="Tuning car hero background" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-background/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-transparent to-background" />
      
      {/* Red glow left */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[150px] -translate-y-1/2" />
      {/* Blue glow right */}
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-[150px] -translate-y-1/2" />

      {/* Horizontal racing stripes */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute top-[52%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary/20 to-transparent" />

      <div className="relative z-10 text-center px-4">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-body text-sm md:text-base uppercase tracking-[0.3em] text-muted-foreground mb-4"
        >
          Prijavi svoje tunirano vozilo
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
          className="font-racing text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-none mb-2"
        >
          <span className="text-foreground">TUNING</span>{" "}
          <span className="text-primary text-glow-red">SHOW</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="font-racing text-lg md:text-2xl tracking-[0.2em] text-muted-foreground uppercase mb-12"
        >
          Registracija
        </motion.p>

        {/* Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center gap-4 md:gap-8 mb-12"
        >
          {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
            <div key={unit} className="flex flex-col items-center">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-card border border-border flex items-center justify-center mb-2">
                <span className="font-racing text-2xl md:text-3xl font-bold text-foreground">
                  {String(timeLeft[unit]).padStart(2, "0")}
                </span>
              </div>
              <span className="font-body text-[10px] md:text-xs uppercase tracking-widest text-muted-foreground">
                {unit === "days" ? "Dana" : unit === "hours" ? "Sati" : unit === "minutes" ? "Min" : "Sek"}
              </span>
            </div>
          ))}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={scrollToReg}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-body font-bold text-sm uppercase tracking-widest px-8 py-4 rounded-lg btn-glow hover:brightness-110 transition-all"
        >
          Prijavi Se
          <ChevronDown size={18} />
        </motion.button>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
