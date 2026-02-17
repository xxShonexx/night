import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import RegistrationSection from "@/components/RegistrationSection";
import InstagramSection from "@/components/InstagramSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <RegistrationSection />
      <InstagramSection />
      <Footer />
    </div>
  );
};

export default Index;
