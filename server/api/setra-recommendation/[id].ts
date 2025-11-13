// import { getRecommendation } from "~/helpers/open-ai-helper";
// import cache from '~/helpers/caching'

// export interface SetraRecommendation {
//   available: boolean;
//   recommendation: string;
//   fromCache: boolean
// }

// export default defineEventHandler(async (event): Promise<SetraRecommendation> => {
//   const fileName = getRouterParam(event, 'id')

//   if (!fileName) {
//     return {
//       available: false,
//       recommendation: '',
//       fromCache: false,
//     }  
//   }

//   let fromCache: boolean = true
//   let recommendation = cache.get<string>(fileName)

//   if (!recommendation) {
//     recommendation = await getRecommendation(`${fileName}.html`)
//     cache.set(fileName, recommendation, 1000 * 60 * 60 * 1)
//     fromCache = false
//   }

//   return {
//     available: true,
//     fromCache,
//     recommendation,
//   }
// })

import { getRecommendation } from '~/helpers/open-ai-helper'
import cache from '~/helpers/caching'

export interface SetraRecommendation {
  available: boolean;
  recommendation: string;
  fromCache: boolean;
}

export default defineEventHandler(async (event): Promise<SetraRecommendation> => {
  const id = getRouterParam(event, 'id')
  const batch = getQuery(event)?.batch as string | null || null

  if (!id) {
    return {
      available: false,
      recommendation: '',
      fromCache: false
    }
  }

  const fileName = `${id}.html`

  let fromCache = true
  let recommendation = cache.get<string>(`${batch ?? 'active'}::${fileName}`)

  if (!recommendation) {
    recommendation = await getRecommendation(fileName, batch)
    cache.set(`${batch ?? 'active'}::${fileName}`, recommendation, 1000 * 60 * 60) // 1 jam
    fromCache = false
  }

  return {
    available: true,
    recommendation,
    fromCache
  }
})
