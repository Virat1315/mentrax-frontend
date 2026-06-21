import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PipelineDetail from "@/components/PipelineDetail";
import LiveConsole from "@/components/LiveConsole";
import MockInterview from "@/components/MockInterview";
import TechStack from "@/components/TechStack";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <div className="grain" />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <PipelineDetail />
        <LiveConsole />
        <MockInterview />
        <TechStack />
      </main>
      <Footer />
    </>
  );
}
