
import { isPlainObject } from './is-plain-object.js'
import { toCamelCase } from './to-camel-case.js'

/**
 * 递归把配置值内部的对象键规范为驼峰
 *
 * 用于把配置值里的 `{ PUBLIC: url }` 绑定为 `{ public: url }`，
 * 与配置路径的命名规范化保持一致。
 * 当对象的键本身是数据时（如以手机号为键的映射），不应调用本函数，见 `@ConfigKey` 的 `preserveKeys`。
 */
export function objectKeysToCamelCase<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => objectKeysToCamelCase(item)) as T
  }

  if (!isPlainObject(value)) return value

  const result: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) {
    result[toCamelCase(key)] = objectKeysToCamelCase(item)
  }

  return result as T
}
