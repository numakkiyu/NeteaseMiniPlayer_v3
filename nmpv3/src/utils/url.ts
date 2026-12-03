/**
 * 资源 URL 安全检查
 *
 * 封面、音频、MediaSession artwork 的地址都来自接口响应，
 * 而接口可能是自建代理、也可能被宿主改指向别处。这些 sink 不执行脚本，
 * 但任意协议/任意域名会让第三方收到访客 IP、UA、Referer（追踪像素），
 * 也会让播放器去加载意料之外的东西。
 *
 * 这里只做一件事：限定协议为 http / https，其余一律拒绝。
 */

/** 允许的协议 */
const SAFE_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * 判断一个资源 URL 是否可以安全地交给 img / audio 使用。
 *
 * 允许：
 * - 绝对地址（http / https）
 * - 协议相对地址（//cdn.example/a.jpg）
 * - 同源相对路径（/api/cover.jpg、./cover.jpg）
 *
 * 拒绝：javascript:、data:、blob:、file:、以及无法解析的输入。
 */
export function isSafeResourceUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const raw = value.trim();

  if (!raw) {
    return false;
  }

  // 协议相对：交给宿主页面的协议决定，不会引入新协议
  if (raw.startsWith("//")) {
    return true;
  }

  try {
    // 用任意基准解析，只为拿到 protocol；相对路径会继承基准的 https
    const parsed = new URL(raw, "https://nmpv3.invalid/");
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * 过滤资源 URL：不安全的返回 undefined，调用方据此跳过赋值。
 * 比在调用点各写一遍判断更不容易漏。
 */
export function safeResourceUrl(value: unknown): string | undefined {
  return isSafeResourceUrl(value) ? value.trim() : undefined;
}
