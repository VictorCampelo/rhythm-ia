import clientPromise from './mongodb'
import {
  AuthSession,
  GameChallenge,
  GameResult,
  Music,
  User,
  UserStats,
} from '../types/auth'

export const getUsersCollection = async () => {
  const client = await clientPromise
  return client.db().collection<User>('users')
}

export const getGameResultsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<GameResult>('gameResults')
}

export const getGameChallengesCollection = async () => {
  const client = await clientPromise
  return client.db().collection<GameChallenge>('gameChallenges')
}

export const getUserStatsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<UserStats>('userStats')
}

export const getMusicsCollection = async () => {
  const client = await clientPromise
  return client.db().collection<Music>('musics')
}
