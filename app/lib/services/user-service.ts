import { getUsersCollection } from '../database/collections'

export const UserService = {
  async getUserById(userId: string) {
    const users = await getUsersCollection()
    const user = await users.findOne({ id: userId })
    if (user) {
      return {
        id: user.id,
        name: user.name,
        image: user.image,
      }
    }
    return null
  },
}
