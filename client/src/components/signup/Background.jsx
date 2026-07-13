import { useEffect } from "react";
const Background = () => {
    useEffect(() => {
    const handleMouseMove = (e) => {
      const blobs = document.querySelectorAll(".floating-blob");
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;

      blobs.forEach((blob, index) => {
        const shift = (index + 1) * 20;
        blob.style.transform = `translate(${x * shift}px, ${y * shift}px)`;
      });
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Floating Neon Accents */}
      <div 
        className="floating-blob absolute w-[500px] h-[500px] rounded-full bg-[#b8c3ff]/20 -top-48 -left-24 blur-[80px] opacity-40 transition-transform duration-300 ease-out animate-pulse"
        style={{ animationDuration: "8s" }}
      />
      <div 
        className="floating-blob absolute w-[600px] h-[600px] rounded-full bg-[#6f00be]/20 -bottom-64 -right-32 blur-[80px] opacity-40 transition-transform duration-300 ease-out animate-pulse"
        style={{ animationDuration: "12s" }}
      />
      {/* Animated Wave Grid Overlay */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#2e5bff_1px,transparent_1px)] [background-size:32px_32px]" />
    </div>
  );

}

export default Background;  