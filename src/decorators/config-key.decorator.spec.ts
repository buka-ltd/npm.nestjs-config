
import { describe, expect, it, test } from '@jest/globals'
import { ConfigKey } from './config-key.decorator.js'
import { ConfigurationDefinitionRegistry } from '~/configuration-registry.js'

class DefaultClass {
  @ConfigKey()
  url!: string
}

class CustomKeyClass {
  @ConfigKey('DATABASE_HOST')
  host!: string
}

class PreserveKeysClass {
  @ConfigKey({ preserveKeys: true })
  fixedOtps!: Record<string, string>
}

class CustomKeyWithPreserveKeysClass {
  @ConfigKey({ key: 'FIXED_OTPS', preserveKeys: true })
  fixedOtps!: Record<string, string>
}

test('ConfigKey() 按属性名绑定并规范化值内部的键', () => {
  const prop = ConfigurationDefinitionRegistry.getProperty(DefaultClass.prototype, 'url')

  expect(prop.exclude).toBe(false)
  expect(prop.bind).toBeUndefined()
  expect(prop.preserveKeys).toBeUndefined()
})

test('ConfigKey(name) 绑定到指定路径', () => {
  const prop = ConfigurationDefinitionRegistry.getProperty(CustomKeyClass.prototype, 'host')

  expect(prop.bind).toBe('DATABASE_HOST')
})

describe('ConfigKey({ preserveKeys: true })', () => {
  it('声明配置值内部的键是数据', () => {
    const prop = ConfigurationDefinitionRegistry.getProperty(PreserveKeysClass.prototype, 'fixedOtps')

    expect(prop.bind).toBeUndefined()
    expect(prop.preserveKeys).toBe(true)
  })

  it('可与自定义路径同时使用', () => {
    const prop = ConfigurationDefinitionRegistry.getProperty(CustomKeyWithPreserveKeysClass.prototype, 'fixedOtps')

    expect(prop.bind).toBe('FIXED_OTPS')
    expect(prop.preserveKeys).toBe(true)
  })

  it('通过实例也能读到原型上注册的元数据', () => {
    const prop = ConfigurationDefinitionRegistry.getProperty(new PreserveKeysClass(), 'fixedOtps')

    expect(prop.preserveKeys).toBe(true)
  })
})
