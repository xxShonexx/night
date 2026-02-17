import { motion } from "framer-motion";
import { Instagram } from "lucide-react";

const InstagramSection = () => {
  return (
    <section id="instagram" className="relative py-20 md:py-32">
      <div className="absolute inset-0 asphalt-texture" />
      <div className="relative z-10 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Instagram size={28} className="text-primary" />
            <h2 className="font-racing text-3xl md:text-4xl font-bold uppercase">Pratite Nas</h2>
          </div>
          <a
            href="https://instagram.com/tuningshow_serbia"
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-lg text-primary hover:text-primary/80 transition-colors font-semibold"
          >
            @tuningshow_serbia
          </a>
        </motion.div>

        {/* Instagram grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-w-5xl mx-auto">
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="aspect-square rounded-lg overflow-hidden border border-border bg-muted group cursor-pointer"
            >
              <img
                src="/placeholder.svg"
                alt={`Instagram post ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 opacity-60 group-hover:opacity-100"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InstagramSection;
