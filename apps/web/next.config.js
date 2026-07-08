/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@tektariq/shared', '@tektariq/policy'],
};
module.exports = nextConfig;
