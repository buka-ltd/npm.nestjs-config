/* eslint-disable @typescript-eslint/no-empty-object-type */

import { toCamelCase } from './to-camel-case.js'


type DeepMergeRight<T, U> = {
  [K in keyof T | keyof U]: K extends keyof U
    ? K extends keyof T
      ? T[K] extends object
        ? U[K] extends object
          ? DeepMergeRight<T[K], U[K]>
          : U[K]
        : U[K]
      : U[K]
    : K extends keyof T
      ? T[K]
      : never;
}

type DeepMergeAll<T extends any[]>
  = T extends [infer F, ...infer R]
    ? F extends object
      ? R extends any[]
        ? DeepMergeRight<F, DeepMergeAll<R>>
        : F
      : never
    : {}

/**
 * 判断是否为可合并的普通对象
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 把任意对象转为可枚举的键值记录
 */
function toRecord(value: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value))
}

/**
 * 深度合并两个配置片段
 *
 * 键按驼峰等价匹配（如 `SMS_OTP` 与 `smsOtp` 视为同一个键），
 * 因此不同 loader 使用不同命名风格时仍能合并到同一配置项。
 * 值对象内部的键只参与合并、不改写：同一来源的 map 键保持原样。
 */
function mergeCamelCaseKeys(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...target }

  for (const [key, value] of Object.entries(source)) {
    const targetKey = Object.keys(result)
      .find((existing) => toCamelCase(existing) === toCamelCase(key)) ?? key

    const existing = result[targetKey]
    result[targetKey] = isPlainObject(existing) && isPlainObject(value)
      ? mergeCamelCaseKeys(existing, value)
      : value
  }

  return result
}


export function deepMergeAll<T extends object[]>(list: T): DeepMergeAll<T> {
  return list.reduce<Record<string, unknown>>(
    (acc, curr) => mergeCamelCaseKeys(acc, toRecord(curr)),
    {},
  ) as DeepMergeAll<T>
}
