
import { describe, expect, it } from '@jest/globals'
import { objectKeysToCamelCase } from './object-keys-to-camel-case.js'

describe('objectKeysToCamelCase', () => {
  it('递归把对象键规范为驼峰', () => {
    expect(
      objectKeysToCamelCase({
        first_name: 'John',
        LastName: 'Doe',
        AGE: 42,
        friends: [
          {
            'first-name': 'Tom',
            LAST_NAME: 'Smith',
            age: 102,
          },
        ],
      }),
    ).toEqual({
      firstName: 'John',
      lastName: 'Doe',
      age: 42,
      friends: [
        {
          firstName: 'Tom',
          lastName: 'Smith',
          age: 102,
        },
      ],
    })
  })

  it('保留 Date、Map 等非普通对象', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z')
    const tags = new Map([['FOO_BAR', 1]])

    expect(objectKeysToCamelCase({ CREATED_AT: createdAt, TAGS: tags })).toEqual({
      createdAt,
      tags,
    })
  })

  it('标量原样返回', () => {
    expect(objectKeysToCamelCase('A_B')).toBe('A_B')
    expect(objectKeysToCamelCase(42)).toBe(42)
    expect(objectKeysToCamelCase(null)).toBeNull()
  })
})
