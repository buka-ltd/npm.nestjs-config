import { describe, expect, it } from '@jest/globals'
import { MergedConfig } from './raw-config-registry.js'


describe('MergedConfig', () => {
  describe('path', () => {
    it('按驼峰等价匹配路径段，并保留值对象内部的键', () => {
      const config = new MergedConfig({
        SMS_OTP: { FIXED_OTPS: { '+8618136552598': '741279' } },
      })

      expect(config.path('SMS_OTP.FIXED_OTPS')).toEqual({ '+8618136552598': '741279' })
      expect(config.extract('smsOtp').path('fixedOtps')).toEqual({ '+8618136552598': '741279' })
    })

    it('精确匹配优先于驼峰等价匹配', () => {
      const config = new MergedConfig({
        fooBar: 'exact',
        FOO_BAR: 'upper',
      })

      expect(config.path('fooBar')).toBe('exact')
      expect(config.path('FOO_BAR')).toBe('upper')
    })

    it('支持点分隔的嵌套路径与数组索引', () => {
      const config = new MergedConfig({
        mysql: { master: { host: 'db' } },
        list: [{ host: 'a' }],
      })

      expect(config.path('mysql.master.host')).toBe('db')
      expect(config.path('list.0.host')).toBe('a')
    })

    it('路径不存在时返回 undefined', () => {
      const config = new MergedConfig({ mysql: { host: 'db' } })

      expect(config.path('mysql.port')).toBeUndefined()
      expect(config.path('redis.host')).toBeUndefined()
    })
  })

  describe('extract', () => {
    it('按驼峰等价匹配作用域', () => {
      const config = new MergedConfig({
        SMS_OTP: { FIXED_OTPS: { '+8618136552598': '741279' } },
      })

      expect(config.extract('smsOtp').path('fixedOtps')).toEqual({ '+8618136552598': '741279' })
    })

    it('作用域不存在时返回空配置', () => {
      const config = new MergedConfig({ MYSQL: { host: 'db' } })

      expect(config.extract('missing').path('host')).toBeUndefined()
    })
  })
})
