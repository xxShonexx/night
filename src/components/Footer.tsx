import { Instagram, Facebook } from "lucide-react";

const Footer = () => {
  return (
    <footer id="footer" className="relative border-t border-border bg-card/30">
      {/* Partners */}
      <div className="container mx-auto px-4 py-12">
        <p className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground text-center mb-8">Partneri</p>
        <div className="flex items-center justify-center gap-8 md:gap-12 flex-wrap opacity-40">
          {["Partner 1", "Partner 2", "Partner 3", "Partner 4"].map((p, i) => (
            <div key={i} className="w-20 h-10 bg-muted rounded flex items-center justify-center">
              <span className="font-body text-[10px] text-muted-foreground">{p}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-muted-foreground">
            Sva prava zadržana © 2026 Tuning Show Srbija
          </p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com/tuningshow_serbia" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
              <Instagram size={18} />
            </a>
            <a href="#" className="text-muted-foreground hover:text-secondary transition-colors">
              <Facebook size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
