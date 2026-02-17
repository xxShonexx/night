import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LogOut, Eye, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

type Registration = Tables<"registrations">;

const statusColors: Record<string, string> = {
  new: "bg-blue-600",
  reviewed: "bg-yellow-600",
  approved: "bg-green-600",
  rejected: "bg-red-600",
};

const Admin = () => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Registration | null>(null);
  const [imageOpen, setImageOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const navigate = useNavigate();

  const openImageViewer = (index: number) => {
    setPhotoIndex(index);
    setImageOpen(true);
  };

  const prevPhoto = () => {
    if (!selected?.photos) return;
    setPhotoIndex((p) => (p - 1 + selected.photos!.length) % selected.photos!.length);
  };

  const nextPhoto = () => {
    if (!selected?.photos) return;
    setPhotoIndex((p) => (p + 1) % selected.photos!.length);
  };

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }
      fetchRegistrations();
    };
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") navigate("/login");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchRegistrations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Greška pri učitavanju prijava");
      console.error(error);
    } else {
      setRegistrations(data || []);
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("registrations").update({ status }).eq("id", id);
    if (error) {
      toast.error("Greška pri ažuriranju statusa");
    } else {
      toast.success("Status ažuriran");
      setRegistrations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (selected?.id === id) setSelected({ ...selected, status });

      // Pošalji email ako je status "approved" ili "rejected"
      if ((status === "approved" || status === "rejected") && selected) {
        try {
          const endpoint = status === "approved" ? "send-approval-email" : "send-rejection-email";
          const { data: { session } } = await supabase.auth.getSession();
          
          // Koristi fetch sa Authorization i apikey header
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${endpoint}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session?.access_token}`,
                "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
              },
              body: JSON.stringify({
                email: selected.email,
                name: selected.name,
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            console.error("Email greška:", data);
            toast.error("Greška pri slanju emaila");
          } else {
            toast.success("Email poslat!");
          }
        } catch (err) {
          console.error("Greška pri slanju emaila:", err);
          toast.error("Greška pri slanju emaila");
        }
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const filtered = filter === "all" ? registrations : registrations.filter((r) => r.status === filter);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="font-racing text-xl text-primary">ADMIN DASHBOARD</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Odjavi se
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Ukupno", count: registrations.length, color: "text-foreground" },
            { label: "Nove", count: registrations.filter((r) => r.status === "new").length, color: "text-blue-400" },
            { label: "Pregledane", count: registrations.filter((r) => r.status === "reviewed").length, color: "text-yellow-400" },
            { label: "Odobrene", count: registrations.filter((r) => r.status === "approved").length, color: "text-green-400" },
            { label: "Odbijene", count: registrations.filter((r) => r.status === "rejected").length, color: "text-red-400" },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
              <p className={`text-3xl font-racing ${s.color}`}>{s.count}</p>
              <p className="text-muted-foreground text-sm font-body">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3 mb-6">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter po statusu" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Sve prijave</SelectItem>
              <SelectItem value="new">Nove</SelectItem>
              <SelectItem value="reviewed">Pregledane</SelectItem>
              <SelectItem value="approved">Odobrene</SelectItem>
              <SelectItem value="rejected">Odbijene</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">{filtered.length} prijava</span>
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-center text-muted-foreground py-12">Učitavanje...</p>
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ime</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vozilo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Datum</TableHead>
                  <TableHead className="text-right">Akcije</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-medium">{reg.name}</TableCell>
                    <TableCell>{reg.email}</TableCell>
                    <TableCell>{reg.vehicle || "—"}</TableCell>
                    <TableCell>
                      <Badge className={`${statusColors[reg.status] || "bg-muted"} text-white`}>
                        {reg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(reg.created_at).toLocaleDateString("sr-RS")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(reg)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      Nema prijava za prikaz.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </main>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader>
            <DialogTitle className="font-racing text-primary">{selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 font-body">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p>{selected.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Instagram</p>
                  <p>{selected.instagram || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Vozilo</p>
                  <p>{selected.vehicle || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Datum</p>
                  <p>{new Date(selected.created_at).toLocaleString("sr-RS")}</p>
                </div>
              </div>

              {selected.description && (
                <div>
                  <p className="text-muted-foreground text-sm">Opis</p>
                  <p className="text-sm">{selected.description}</p>
                </div>
              )}

              {selected.photos && selected.photos.length > 0 && (
                <div>
                  <p className="text-muted-foreground text-sm mb-2">Fotografije</p>
                  <div className="grid grid-cols-2 gap-2">
                    {selected.photos.map((url, i) => (
                      <button
                        key={i}
                        onClick={(e) => { e.stopPropagation(); openImageViewer(i); }}
                        className="p-0 m-0"
                      >
                        <img src={url} alt={`Foto ${i + 1}`} className="rounded-lg w-full h-32 object-cover border border-border hover:opacity-80 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-muted-foreground text-sm mb-2">Promeni status</p>
                <div className="flex gap-2">
                  {["new", "reviewed", "approved", "rejected"].map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={selected.status === s ? "default" : "outline"}
                      onClick={() => updateStatus(selected.id, s)}
                      className={selected.status === s ? statusColors[s] + " text-white" : ""}
                    >
                      {s === "new" ? "Nova" : s === "reviewed" ? "Pregledana" : s === "approved" ? "Odobrena" : "Odbij"}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Image viewer lightbox */}
      <Dialog open={imageOpen} onOpenChange={(open) => { if (!open) setImageOpen(false); }}>
        <DialogContent className="max-w-5xl w-full bg-transparent p-0">
          <div className="relative flex items-center justify-center">
            <button onClick={prevPhoto} className="absolute left-4 top-1/2 -translate-y-1/2 bg-card rounded-full p-2">
              <ChevronLeft className="h-6 w-6" />
            </button>

            <img src={selected?.photos?.[photoIndex]} alt={`Foto ${photoIndex + 1}`} className="max-h-[80vh] object-contain" />

            <button onClick={nextPhoto} className="absolute right-4 top-1/2 -translate-y-1/2 bg-card rounded-full p-2">
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
