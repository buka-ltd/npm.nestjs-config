
import { beforeEach, describe, expect, it } from '@jest/globals'
import { ConfigurationFactory } from './configuration-factory.js'
import { Configuration } from './decorators/configuration.decorator.js'
import { ConfigKey } from './decorators/config-key.decorator.js'
import { MergedConfig } from './raw-config-registry.js'
import { RuntimeConfig } from './runtime-config.js'

@Configuration('value_keys')
class ValueKeysConfig {
  endpoints: Record<string, string> = {}
}

@Configuration('plain_record')
class PlainRecordConfig {
  fixedOtps: Record<string, string> = {}
}

@Configuration('preserved_record')
class PreservedRecordConfig {
  @ConfigKey({ preserveKeys: true })
  fixedOtps: Record<string, string> = {}
}

@Configuration('bind_scope')
class BindConfig {
  @ConfigKey('CUSTOM_MAP')
  values: Record<string, string> = {}
}

@Configuration('bind_preserve_scope')
class BindPreserveConfig {
  @ConfigKey({ key: 'CUSTOM_MAP', preserveKeys: true })
  values: Record<string, string> = {}
}

function build<T>(ctor: new () => T, scope: string, data: Record<string, any>): Promise<T> {
  const rc = new RuntimeConfig({ loaders: [] })
  return ConfigurationFactory.build(rc, new MergedConfig(data), { ctor, scope }) as Promise<T>
}

beforeEach(() => {
  ;(ConfigurationFactory as any).instances = new Map()
})

describe('配置值内部对象键', () => {
  it('默认按驼峰规范化（环境变量 ENDPOINTS__PUBLIC 绑定为 public）', async () => {
    const config = await build(ValueKeysConfig, 'valueKeys', {
      value_keys: {
        endpoints: {
          PUBLIC: 'https://galaxy.buka.team',
          INTERNAL: 'http://galaxy.default.svc.cluster.local',
        },
      },
    })

    expect(config.endpoints).toEqual({
      public: 'https://galaxy.buka.team',
      internal: 'http://galaxy.default.svc.cluster.local',
    })
  })

  it('未声明 preserveKeys 时，映射的键按驼峰规范化', async () => {
    const config = await build(PlainRecordConfig, 'plainRecord', {
      plain_record: { fixed_otps: { '+8613800138000': '246810' } },
    })

    expect(config.fixedOtps).toEqual({ 8613800138000: '246810' })
  })

  it('声明 preserveKeys 后，映射的键原样保留', async () => {
    const config = await build(PreservedRecordConfig, 'preservedRecord', {
      preserved_record: { fixed_otps: { '+8613800138000': '246810' } },
    })

    expect(config.fixedOtps).toEqual({ '+8613800138000': '246810' })
  })
})

describe('@ConfigKey 绑定', () => {
  it('按自定义路径绑定，并规范化值内部的键', async () => {
    const config = await build(BindConfig, 'bindScope', {
      CUSTOM_MAP: { PUBLIC: 'https://galaxy.buka.team' },
    })

    expect(config.values).toEqual({ public: 'https://galaxy.buka.team' })
  })

  it('自定义路径与 preserveKeys 同时生效', async () => {
    const config = await build(BindPreserveConfig, 'bindPreserveScope', {
      CUSTOM_MAP: { '+8613800138000': '246810' },
    })

    expect(config.values).toEqual({ '+8613800138000': '246810' })
  })
})
