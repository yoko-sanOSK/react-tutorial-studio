import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Sandpack (@codesandbox/sandpack-react) のバンドラークライアントは、
   * iframe と MessageChannel でハンドシェイクしてから "done" 状態になる。
   * React Strict Mode の二重マウントでこのハンドシェイクが取り逃がされ、
   * クライアントが "initializing" のまま止まり、コード編集がプレビューに
   * 反映されなくなる（初回のバンドルだけ成功して見える）。
   */
  reactStrictMode: false,

  images: {
    // Google アカウントのプロフィール画像
    remotePatterns: [new URL("https://lh3.googleusercontent.com/**")],
  },
};

export default nextConfig;
