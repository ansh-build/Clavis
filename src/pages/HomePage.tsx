import HeroCanvas from '../components/HeroCanvas';
import VaultCategories from '../components/VaultCategories';
import StructuredPaths from '../components/StructuredPaths';
import CourseLibrary from '../components/CourseLibrary';

export default function HomePage() {
  return (
    <>
      {/* ── Frame-Sequence Canvas Hero — pinned by GSAP ScrollTrigger ── */}
      <HeroCanvas />

      {/* Categories Overview Grid */}
      <section className="relative z-10 w-full py-20 px-6 md:px-12 lg:px-24 bg-black">
        <VaultCategories />
      </section>

      {/* Structured Paths */}
      <StructuredPaths />

      {/* Main Course Library */}
      <CourseLibrary />
    </>
  );
}
