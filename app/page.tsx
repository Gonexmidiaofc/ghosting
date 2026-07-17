import dynamic from "next/dynamic"
import { CinematicHero } from "@/components/cinematic-hero"
import { ProblemSection } from "@/components/problem-section"
import { Footer } from "@/components/footer"
import { FloatingWhatsApp } from "@/components/floating-whatsapp"
import { NetworkBackground } from "@/components/network-background"

const InfrastructureSection = dynamic(
  () =>
    import("@/components/infrastructure-section").then(
      (m) => m.InfrastructureSection
    ),
  {
    loading: () => <div className="section-defer min-h-[28rem]" aria-hidden />,
  }
)

const OperationsSection = dynamic(
  () =>
    import("@/components/operations-section").then((m) => m.OperationsSection),
  {
    loading: () => <div className="section-defer min-h-[28rem]" aria-hidden />,
  }
)

const SaasDashboard = dynamic(
  () => import("@/components/saas-dashboard").then((m) => m.SaasDashboard),
  {
    loading: () => <div className="section-defer min-h-[36rem]" aria-hidden />,
  }
)

const Differentials = dynamic(
  () => import("@/components/differentials").then((m) => m.Differentials),
  {
    loading: () => <div className="section-defer min-h-[24rem]" aria-hidden />,
  }
)

const Services = dynamic(
  () => import("@/components/services").then((m) => m.Services),
  {
    loading: () => <div className="section-defer min-h-[32rem]" aria-hidden />,
  }
)

const FinalCTA = dynamic(
  () => import("@/components/final-cta").then((m) => m.FinalCTA),
  {
    loading: () => <div className="section-defer min-h-[20rem]" aria-hidden />,
  }
)

export default function Home() {
  return (
    <main className="min-h-screen bg-background relative">
      <NetworkBackground />
      <div className="relative z-10">
        <CinematicHero />
        <div className="section-defer">
          <ProblemSection />
        </div>
        <div className="section-defer">
          <InfrastructureSection />
        </div>
        <div className="section-defer">
          <OperationsSection />
        </div>
        <div className="section-defer">
          <SaasDashboard />
        </div>
        <div className="section-defer">
          <Differentials />
        </div>
        <div className="section-defer">
          <Services />
        </div>
        <div className="section-defer">
          <FinalCTA />
        </div>
        <Footer />
      </div>
      <FloatingWhatsApp />
    </main>
  )
}
