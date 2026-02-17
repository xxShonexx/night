import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, X, Trophy, Camera, Star, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

const MAX_FILES = 4;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const RegistrationSection = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    instagram: "",
    email: "",
    vehicle: "",
    description: "",
    honeypot: "", // spam protection
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    const valid = selected.filter((f) => {
      if (!["image/jpeg", "image/png"].includes(f.type)) {
        toast({ title: "Greška", description: `${f.name} — Samo JPG/PNG fajlovi.`, variant: "destructive" });
        return false;
      }
      if (f.size > MAX_FILE_SIZE) {
        toast({ title: "Greška", description: `${f.name} — Max 10MB po fajlu.`, variant: "destructive" });
        return false;
      }
      return true;
    });

    const total = [...files, ...valid].slice(0, MAX_FILES);
    setFiles(total);
    setPreviews(total.map((f) => URL.createObjectURL(f)));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (idx: number) => {
    setFiles((p) => p.filter((_, i) => i !== idx));
    setPreviews((p) => p.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.honeypot) return; // bot trap

    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "Greška", description: "Ime i email su obavezni.", variant: "destructive" });
      return;
    }
    if (!consent) {
      toast({ title: "Greška", description: "Morate prihvatiti uslove.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("instagram", form.instagram.trim());
      formData.append("email", form.email.trim());
      formData.append("vehicle", form.vehicle.trim());
      formData.append("description", form.description.trim());
      formData.append("consent", String(consent));
      files.forEach((f, i) => formData.append(`photo_${i}`, f));

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-registration`,
        {
          method: "POST",
          headers: {
            "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || data?.error) throw new Error(data?.error || "Greška pri slanju");

      toast({ title: "Uspešno!", description: "Vaša prijava je poslata. Hvala!" });
      setForm({ name: "", instagram: "", email: "", vehicle: "", description: "", honeypot: "" });
      setFiles([]);
      setPreviews([]);
      setConsent(false);
    } catch {
      toast({ title: "Greška", description: "Došlo je do greške. Pokušajte ponovo.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  return (
    <section id="registration" className="relative py-20 md:py-32">
      <div className="absolute inset-0 asphalt-texture" />
      <div className="relative z-10 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-racing text-3xl md:text-5xl font-bold uppercase mb-4">
            <span className="text-primary text-glow-red">Registracija</span>
          </h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 max-w-6xl mx-auto">
          {/* Form - Left */}
          <motion.form
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="lg:col-span-3 space-y-5 bg-card/50 border border-border rounded-xl p-6 md:p-8 backdrop-blur-sm"
          >
            {/* Honeypot */}
            <input type="text" name="website" className="hidden" value={form.honeypot} onChange={(e) => update("honeypot", e.target.value)} tabIndex={-1} autoComplete="off" />

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">Ime i Prezime *</label>
                <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Marko Marković" className="bg-muted border-border text-foreground placeholder:text-muted-foreground" required />
              </div>
              <div>
                <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">Instagram Profil</label>
                <Input value={form.instagram} onChange={(e) => update("instagram", e.target.value)} placeholder="@username" className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">Email Adresa *</label>
                <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="email@primer.com" className="bg-muted border-border text-foreground placeholder:text-muted-foreground" required />
              </div>
              <div>
                <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">Vozilo — Marka i Model</label>
                <Input value={form.vehicle} onChange={(e) => update("vehicle", e.target.value)} placeholder="BMW E36 328i" className="bg-muted border-border text-foreground placeholder:text-muted-foreground" />
              </div>
            </div>

            <div>
              <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">Opis Auta</label>
              <Textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Opišite modifikacije na vašem vozilu..." rows={4} className="bg-muted border-border text-foreground placeholder:text-muted-foreground resize-none" />
            </div>

            {/* Photo upload */}
            <div>
              <label className="font-body text-sm font-semibold text-foreground mb-1.5 block">
                Fotografije ({files.length}/{MAX_FILES})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {previews.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border group">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeFile(i)} className="absolute top-1 right-1 bg-background/80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={14} className="text-foreground" />
                    </button>
                  </div>
                ))}
                {files.length < MAX_FILES && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <Upload size={20} className="text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">JPG/PNG</span>
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={handleFileChange} />
            </div>

            {/* GDPR */}
            <div className="flex items-start gap-3">
              <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5 border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
              <span className="font-body text-xs text-muted-foreground leading-relaxed">
                Prihvatam da se moji podaci koriste isključivo za potrebe registracije na Tuning Show događaj. Podaci neće biti deljeni sa trećim licima.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary text-primary-foreground font-body font-bold text-base uppercase tracking-widest py-4 rounded-lg btn-glow hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : null}
              {isSubmitting ? "Slanje..." : "Pošalji Prijavu"}
            </button>
          </motion.form>

          {/* Info - Right */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-6"
          >
            <div className="bg-card/50 border border-border rounded-xl p-6 md:p-8 backdrop-blur-sm">
              <h3 className="font-racing text-xl font-bold text-foreground uppercase mb-6">Zašto Prijaviti?</h3>

              {[
                { icon: Trophy, color: "text-primary", title: "Osvoji Nagrade", desc: "Pehari i vredne nagrade za najbolje auto u više kategorija." },
                { icon: Camera, color: "text-secondary", title: "Izloži Svoje Auto", desc: "Pokaži svoj tuning i budi deo spektakla pred hiljadama posetilaca." },
                { icon: Star, color: "text-primary", title: "Postani Slavan", desc: "Prilika da se pojavljuješ u auto magazinima i na društvenim mrežama." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 mb-6 last:mb-0">
                  <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 ${item.color}`}>
                    <item.icon size={20} />
                  </div>
                  <div>
                    <h4 className="font-body text-sm font-bold text-foreground mb-1">{item.title}</h4>
                    <p className="font-body text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats card */}
            <div className="bg-card/50 border border-border rounded-xl p-6 backdrop-blur-sm">
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { num: "500+", label: "Vozila" },
                  { num: "10K+", label: "Posetilaca" },
                  { num: "50+", label: "Nagrada" },
                ].map((s, i) => (
                  <div key={i}>
                    <p className="font-racing text-xl md:text-2xl font-bold text-primary">{s.num}</p>
                    <p className="font-body text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default RegistrationSection;
