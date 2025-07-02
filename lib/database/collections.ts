import clientPromise from './mongodb'

export const getUsersCollection = async () => {
  const client = await clientPromise
  return client.db().collection('users')
}

export const getGameResultsCollection = async () => {
  const client = await clientPromise
  return client.db().collection('gameResults')
}

export const getUserStatsCollection = async () => {
  const client = await clientPromise
  return client.db().collection('userStats')
}
