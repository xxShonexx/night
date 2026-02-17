import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { X, Instagram, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Registration = Tables<"registrations">;

const Approved = () => {
  const [approved, setApproved] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhotos, setSelectedPhotos] = useState<string[] | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApproved = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
      } else {
        setApproved(data || []);
      }
      setLoading(false);
    };

    fetchApproved();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="relative py-20 md:py-32 pt-40">
        <div className="absolute inset-0 asphalt-texture opacity-20" />
        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="font-racing text-4xl md:text-5xl font-bold uppercase mb-4">
              <span className="text-primary text-glow-red">ODOBRENI</span> UČESNICI
            </h1>
            <p className="text-muted-foreground font-body">Vozila koja su odobrena za Tuning Show</p>
          </motion.div>
        </div>
      </div>

      {/* Gallery */}
      <div className="container mx-auto px-4 py-16">
        {loading ? (
          <p className="text-center text-muted-foreground">Učitavanje...</p>
        ) : approved.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">Nema odobljenih učesnika</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {approved.map((reg, i) => (
              <motion.div
                key={reg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl overflow-hidden card-glow hover:border-primary/50 transition-all"
              >
                {/* Main Image */}
                <div className="relative cursor-pointer group">
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                      {reg.photos && reg.photos.length > 0 ? (
                      <img
                        src={reg.photos[0]}
                        alt={reg.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onClick={() => { setSelectedPhotos(reg.photos || []); setSelectedIndex(0); }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        Nema slike
                      </div>
                    )}
                  </div>

                  {/* Photo count badge */}
                  {reg.photos && reg.photos.length > 1 && (
                    <div className="absolute top-3 right-3 bg-background/80 backdrop-blur px-2 py-1 rounded text-xs font-bold text-primary">
                      +{reg.photos.length - 1}
                    </div>
                  )}

                  {/* Hover overlay (clickable) */}
                  <div
                    role="button"
                    aria-label="Pogledaj sve slike"
                    onClick={() => { setSelectedPhotos(reg.photos || []); setSelectedIndex(0); }}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer pointer-events-none group-hover:pointer-events-auto"
                  >
                    <span className="text-white font-body font-bold">Pogledaj sve slike</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-racing text-lg font-bold text-primary mb-1">{reg.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{reg.vehicle}</p>
                  {reg.instagram && (
                    <a
                      href={`https://instagram.com/${reg.instagram.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-secondary hover:text-secondary/80 transition flex items-center gap-1"
                    >
                      <Instagram size={14} />
                      {reg.instagram}
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Photo Modal */}
      {selectedPhotos && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-4"
          onClick={() => { setSelectedPhotos(null); setSelectedIndex(0); }}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setSelectedPhotos(null);
              setSelectedIndex(0);
            }
            if (e.key === "ArrowLeft") {
              setSelectedIndex((s) => Math.max(0, s - 1));
            }
            if (e.key === "ArrowRight") {
              setSelectedIndex((s) => Math.min((selectedPhotos?.length || 1) - 1, s + 1));
            }
          }}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <button
              onClick={() => { setSelectedPhotos(null); setSelectedIndex(0); }}
              className="absolute -top-10 right-0 text-white hover:text-primary transition z-10"
            >
              <X size={28} />
            </button>

            {/* Single Image Viewer */}
            <div className="relative bg-black/0 flex items-center justify-center">
              <button
                onClick={() => setSelectedIndex((s) => Math.max(0, s - 1))}
                disabled={selectedIndex === 0}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 p-2 rounded-full text-white disabled:opacity-40 z-20"
              >
                <ChevronLeft size={28} />
              </button>

              <div className="max-h-[80vh] flex items-center justify-center">
                <motion.img
                  src={selectedPhotos[selectedIndex]}
                  alt={`Slika ${selectedIndex + 1}`}
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="max-h-[80vh] max-w-full object-contain rounded-lg"
                />
              </div>

              <button
                onClick={() => setSelectedIndex((s) => Math.min((selectedPhotos?.length || 1) - 1, s + 1))}
                disabled={selectedIndex === (selectedPhotos?.length || 1) - 1}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 p-2 rounded-full text-white disabled:opacity-40 z-20"
              >
                <ChevronRight size={28} />
              </button>

              {/* Index / counter */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-background/80 px-3 py-1 rounded text-sm text-white">
                {selectedIndex + 1} / {selectedPhotos.length}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <Footer />
    </div>
  );
};

export default Approved;
