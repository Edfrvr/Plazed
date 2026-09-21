import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Our own packages live in node_modules as workspace links and their entry
  // point is a TypeScript file. Next does not compile anything inside
  // node_modules unless told to, and a file it will not compile is a file it
  // will not resolve, which arrives as "module not found" rather than as
  // anything about TypeScript.
  //
  // Turbopack usually spots workspace packages and handles this on its own,
  // which is why a laptop build passes. That detection depends on how the links
  // resolve and it does not happen on Vercel, so they are named here instead of
  // relied upon.
  transpilePackages: ["@plazed/core", "@plazed/db", "@plazed/auth"],
};

export default nextConfig;
