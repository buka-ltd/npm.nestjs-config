
/**
 * 判断是否为普通对象
 *
 * 只有由 `{}`、`Object.create(null)` 或 JSON 解析产生的对象才参与键名规范化与合并；
 * Date、Buffer、类实例等对象保持原样。
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false

  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}
