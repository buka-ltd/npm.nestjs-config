import { describe, expect, it, test } from '@jest/globals'
import { deepMergeAll } from './deep-merge-all.js'


test('deepMergeAll', () => {
  expect(
    deepMergeAll([
      { a: { b: { c: 1 } } },
      { a: { b: { d: 2 } } },

    ]),
  ).toEqual({ a: { b: { c: 1, d: 2 } } })
})

describe('deepMergeAll 驼峰键合并', () => {
  it('按驼峰等价合并不同命名风格的键', () => {
    const merged = deepMergeAll([
      { SMS_OTP: { FIXED_OTPS: { '+8613800138000': '246810' } } },
      { smsOtp: { fixedOtps: { '+8613900139000': '135790' } } },
    ])

    expect(merged).toEqual({
      SMS_OTP: { FIXED_OTPS: { '+8613800138000': '246810', '+8613900139000': '135790' } },
    })
  })

  it('不改变值对象内部的键', () => {
    const merged = deepMergeAll([
      { SMS_OTP: { FIXED_OTPS: { '+8613800138000': '246810' } } },
    ])

    expect(merged).toEqual({ SMS_OTP: { FIXED_OTPS: { '+8613800138000': '246810' } } })
  })

  it('数组值整体替换', () => {
    const merged = deepMergeAll([
      { list: [1, 2] },
      { list: [3] },
    ])

    expect(merged).toEqual({ list: [3] })
  })

  it('空列表返回空对象', () => {
    expect(deepMergeAll([])).toEqual({})
  })
})
