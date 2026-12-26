const baseURL =
  (
    globalThis as typeof globalThis & {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env?.NUXT_APP_BASE_URL || "/";

export default defineNuxtConfig({
  compatibilityDate: "2026-07-31",
  devtools: { enabled: true },
  devServer: {
    port: 3005,
  },
  ssr: true,
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    public: {
      formSubmitEmail: "r.xing.3569@gmail.com",
    },
  },
  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: "zh-Hant" },
      title: "5DAY｜每天都有一點可愛",
      meta: [
        { name: "robots", content: "noindex, nofollow" },
        {
          name: "description",
          content: "5DAY 日系可愛拼貼風品牌頁面，每天替生活貼上一點喜歡。",
        },
        { name: "theme-color", content: "#e9f2fc" },
      ],
      link: [{ rel: "icon", type: "image/x-icon", href: `${baseURL}5day.ico` }],
    },
  },
  nitro: {
    prerender: {
      routes: ["/", "/date/1", "/date/feedback", "/wallpaper", "/park"],
    },
  },
});
