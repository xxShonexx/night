import { motion } from "framer-motion";

const winners = [
  { title: "Best Stance", subtitle: "Najbolji Stance", image: "/placeholder.svg" },
  { title: "Best Engine Bay", subtitle: "Najbolji Motor", image: "/placeholder.svg" },
  { title: "Best Interior", subtitle: "Najbolji Enterijer", image: "/placeholder.svg" },
];

const WinnersSection = () => {
  return (
    <section id="winners" className="relative py-20 md:py-32">
      <div className="absolute inset-0 asphalt-texture" />
      <div className="relative z-10 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-racing text-3xl md:text-5xl font-bold uppercase mb-4">
            Prethodni <span className="text-primary text-glow-red">Pobednici</span>
          </h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {winners.map((w, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="group relative overflow-hidden rounded-xl border border-border bg-card cursor-pointer card-glow transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={w.image}
                  alt={w.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="font-racing text-lg font-bold text-foreground italic">{w.title}</p>
                <p className="font-body text-xs text-muted-foreground uppercase tracking-widest">{w.subtitle}</p>
              </div>
              {/* Top glow line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WinnersSection;
