import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@super-os/ui', '@super-os/contracts'],
};

export default nextConfig;
