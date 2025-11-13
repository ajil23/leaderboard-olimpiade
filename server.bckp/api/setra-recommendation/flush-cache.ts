import cache from '~/helpers/caching'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  if (query.key !== process.env.CLEAR_CACHE_KEY) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid cache key'
    })
  }

  cache.flushAll()
  return {
    success: true,
    message: 'Cache flushed successfully'
  }
})