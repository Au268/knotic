import Background from "../components/signup/Background";
import SignupForm from "../components/signup/SignupForm";
const SignupPage = () => {
return (
    <div className="bg-[#031427] text-[#d3e4fe] min-h-screen flex items-center justify-center overflow-hidden select-none selection:bg-[#b8c3ff] selection:text-[#002388] relative font-sans">
      
      {/* Dynamic Background Components */}
      <Background />

      {/* Main Content Canvas */}
      <main className="relative z-10 w-full max-w-screen-xl px-4 md:px-8 py-10 flex flex-col items-center">
        
        {/* Brand Header Section */}
        <header className="mb-10 text-center animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-3xl md:text-4xl font-bold text-[#b8c3ff] tracking-tight mb-1">
            Knotic Digital
          </h1>
          <p className="text-base font-normal text-[#c4c5d9] max-w-md mx-auto">
            Join the most vibrant community where creativity meets connection.
          </p>
        </header>

        {/* Signup Container Component */}
        <SignupForm />

        {/* Footer Visual Hint */}
        <footer className="mt-16 opacity-40 hover:opacity-100 transition-opacity duration-500">
          <div className="flex items-center gap-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-[#b8c3ff]" />
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-[#b8c3ff] animate-bounce" style={{ animationDelay: "0.1s" }} />
              <div className="w-2 h-2 rounded-full bg-[#ddb7ff] animate-bounce" style={{ animationDelay: "0.2s" }} />
              <div className="w-2 h-2 rounded-full bg-[#ffb2b7] animate-bounce" style={{ animationDelay: "0.3s" }} />
            </div>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-[#b8c3ff]" />
          </div>
        </footer>
      </main>

      {/* Side Graphic for Desktop (Asymmetric element) */}
      <div className="hidden xl:block absolute right-[-5%] top-1/2 -translate-y-1/2 rotate-12 opacity-20 pointer-events-none z-10">
        <div className="bg-[#102034]/70 backdrop-blur-[20px] border border-white/10 w-64 h-96 rounded-3xl flex items-center justify-center overflow-hidden p-1">
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#b8c3ff]/30 to-[#6f00be]/30" />
        </div>
      </div>
    </div>
  );
}

export default SignupPage;