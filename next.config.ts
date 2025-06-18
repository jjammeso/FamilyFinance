import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === 'development';

const withPWA = require('next-pwa')({
  dest: 'public',
  disable: isDev,
  register: true,
  skipWaiting: true
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* config options here */
};

export default withPWA(nextConfig);
