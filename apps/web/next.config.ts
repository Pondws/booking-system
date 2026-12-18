import type { NextConfig } from "next";

// const defaultShop = process.env.DEFAULT_SHOP_SLUG;
// if (!defaultShop) throw new Error("DEFAULT_SHOP_SLUG is not set");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // async redirects() {
  //   return [
  //     {
  //       source: "/",
  //       destination: `/shops/${encodeURIComponent(defaultShop)}`,
  //       permanent: false,
  //     },
  //   ];
  // },
};

export default nextConfig;
