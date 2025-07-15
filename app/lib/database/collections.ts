import clientPromise from './mongodb'
import {
  AuthSession,
  GameResult,
  Music,
  Season,
  User,
  UserStats,
} from '../types/collections'

export const getUsersCollection = async () => {
  const client = await clientPromise
  return client.db().collection<User>('users')
}

export const getGameResultsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<GameResult>('gameResults')
}

export const getUserStatsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<UserStats>('userStats')
}

export const getMusicsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<Music>('musics')
}

export const getSeasonsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<Season>('seasons')
}
