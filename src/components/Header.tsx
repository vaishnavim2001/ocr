import React from "react";
import { Cpu, Zap } from "lucide-react";

const Header: React.FC = () => {
  return (
    <header className="relative py-8 px-4 overflow-hidden">
      <div className="absolute inset-0 bg-glow opacity-50" />

      <div className="relative max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-gradient">Document OCR</span>
          <br />
        </h1>
      </div>
    </header>
  );
};

export default Header;
