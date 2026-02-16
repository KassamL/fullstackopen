const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

test('dummy returns one', () => {
  const blogs = []

  const result = listHelper.dummy(blogs)
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  const listWithOneBlog = [
    {
      _id: '5a422aa71b54a67625325234',
      title: 'Go To Statement Considered Harmful',
      author: 'Edsger W. Dijkstra',
      url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
      likes: 5,
      __v: 0
    }
  ]

  test('when list has only one blog, equals the likes of that', () => {
    const result = listHelper.totalLikes(listWithOneBlog)
    assert.strictEqual(result, 5)
  })
})

test('of a bigger list is calculated right', () => {
  const blogs = [
    {
      _id: '1',
      title: 'A',
      author: 'Edsger W. Dijkstra',
      url: 'x',
      likes: 2,
      __v: 0
    },
    {
      _id: '2',
      title: 'B',
      author: 'Brad W. Dijkstra',
      url: 'y',
      likes: 5,
      __v: 0
    },
    {
      _id: '3',
      title: 'C',
      author: 'Detlef W. Dijkstra',
      url: 'z',
      likes: 3,
      __v: 0
    }
  ]

  const result = listHelper.totalLikes(blogs)
  assert.strictEqual(result, 10)
})
