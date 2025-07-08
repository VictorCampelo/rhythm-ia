import { getUsersCollection } from '../database/collections'
import { ObjectId } from 'mongodb'

export const UserService = {
  async getUserById(userId: string) {
    if (!ObjectId.isValid(userId)) {
      return null
    }
    const users = await getUsersCollection()
    const user = await users.findOne({ _id: new ObjectId(userId) })
    if (user) {
      return {
        id: user._id.toString(),
        name: user.name,
        image: user.image,
      }
    }
    return null
  },
}
