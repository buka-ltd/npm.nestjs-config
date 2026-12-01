
import { ConfigurationDefinitionRegistry } from '~/configuration-registry.js'


export interface ConfigKeyOptions {
  /**
   * 绑定到配置源的路径
   *
   * 省略时使用属性名。
   */
  key?: string

  /**
   * 配置值内部的对象键是数据，原样保留
   *
   * 默认会把配置值内部的键规范为驼峰（如 `{ PUBLIC: url }` → `{ public: url }`），
   * 与配置路径的处理保持一致；当对象的键本身是数据时（如手机号 → 验证码的映射）
   * 应设为 `true`，避免键名被改写。
   * @default false
   */
  preserveKeys?: boolean
}

export function ConfigKey(keyOrOptions?: string | ConfigKeyOptions): PropertyDecorator {
  const options: ConfigKeyOptions = typeof keyOrOptions === 'string'
    ? { key: keyOrOptions }
    : keyOrOptions ?? {}

  return (target, propertyKey) => {
    if (typeof propertyKey === 'symbol' && typeof options.key !== 'string') {
      throw new Error('[@buka/nestjs-config] @ConfigKey("YOUR_KEY") must be set, if the property key of the class is a symbol')
    }

    ConfigurationDefinitionRegistry.registerProperty(target, {
      propertyKey,
      bind: options.key,
      exclude: false,
      preserveKeys: options.preserveKeys,
    })
  }
}
